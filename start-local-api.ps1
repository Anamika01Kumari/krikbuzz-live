param([switch]$Restart, [switch]$UseRelease, [switch]$Background, [switch]$Built)
$ErrorActionPreference = 'Stop'
$previousEnvironment = @{}
Push-Location $PSScriptRoot
try {
    if (!(Get-Command dotnet -ErrorAction SilentlyContinue) -or !((dotnet --list-sdks) -match '^8\.')) {
        throw 'Install Microsoft.DotNet.SDK.8 and reopen PowerShell.'
    }
    $local = (Resolve-Path '.tools/mysql-local').Path.Replace('\','/')
    foreach ($line in Get-Content .env) {
        if ($line -match '^([A-Za-z0-9_]+)=(.+)$') {
            $previousEnvironment[$Matches[1]] = [Environment]::GetEnvironmentVariable($Matches[1],'Process')
            [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], 'Process')
        }
    }
    if ($env:ConnectionStrings__DefaultConnection -notmatch '^Server=127\.0\.0\.1;Port=13306;Database=krikbuzz_live;User=krik;Password=[0-9A-F]{64};Pooling=true$') {
        throw 'Expected the project-only MySQL connection on port 13306.'
    }
    $env:ASPNETCORE_URLS = 'http://localhost:5000'
    $listener = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    if (13306 -notin $listener.Port) {
        Start-Process -WindowStyle Hidden -FilePath mysqld.exe -ArgumentList "`"--defaults-file=$local/my.ini`""
        Start-Sleep -Seconds 5
    }
    $data = mysql "--defaults-file=$local/client.ini" -N -B --raw -e 'SELECT @@datadir'
    if ($LASTEXITCODE -ne 0 -or $data.Replace('\','/').TrimEnd('/') -ne "$local/data") {
        throw 'Could not verify project MySQL instance. No migration attempted.'
    }
    if ($env:ASPNETCORE_ENVIRONMENT -ne 'Development') {
        throw 'The isolated local launcher requires Development.'
    }
    # This machine cannot negotiate Schannel TLS. Only the verified loopback
    # database uses this transport. Pin its RSA key for password exchange.
    $serverKey = (Resolve-Path "$local/data/public_key.pem").Path
    $env:ConnectionStrings__DefaultConnection += ";SslMode=Disabled;ServerRSAPublicKeyFile=$serverKey"
    $configuration = if ($UseRelease) { 'Release' } else { 'Debug' }
    if ($UseRelease -or $Built) {
        if (!(Test-Path "backend/Krikbuzz.Api/bin/$configuration/net8.0/Krikbuzz.Api.exe")) {
            throw 'Build the Release solution before using -UseRelease.'
        }
    } else {
        dotnet build backend/Krikbuzz.sln --no-restore
        if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
    }
    if ($Restart) {
        $allowed = @('Debug','Release') | ForEach-Object {
            Join-Path $PSScriptRoot "backend\Krikbuzz.Api\bin\$_\net8.0\Krikbuzz.Api.exe"
        }
        $api = @(Get-Process Krikbuzz.Api -ErrorAction SilentlyContinue | Where-Object { $_.Path -in $allowed })
        if ($api.Count -gt 1) { throw 'Multiple project instances running. Select one manually.' }
        if ($api.Count -eq 1) {
            Stop-Process -InputObject $api[0] -ErrorAction Stop
            if (!$api[0].WaitForExit(5000)) { throw 'Previous API did not stop.' }
        }
    }
    if ($Background) {
        $dir = Join-Path $PSScriptRoot 'backend\Krikbuzz.Api'
        $exe = Join-Path $dir "bin\$configuration\net8.0\Krikbuzz.Api.exe"
        $name = 'connected-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
        $runner = Start-Process -WindowStyle Hidden -FilePath $exe -WorkingDirectory $dir -PassThru -RedirectStandardOutput "$PSScriptRoot\.tools\$name.log" -RedirectStandardError "$PSScriptRoot\.tools\$name-error.log"
        for ($i=0; $i -lt 30; $i++) {
            if ($runner.HasExited) { throw "API exited. Check .tools/$name-error.log privately." }
            try {
                $response = Invoke-WebRequest -UseBasicParsing -Uri http://localhost:5000/api/health -TimeoutSec 2
                if ([string]$response.Headers['X-Krikbuzz-Process'] -eq [string]$runner.Id -and ($response.Content | ConvertFrom-Json).status -eq 'ok') {
                    Write-Host "Verified API process $($runner.Id). Logs in .tools/$name.log"
                    return
                }
            } catch { if ($runner.HasExited) { throw "API startup failed. Inspect .tools/$name-error.log privately." } }
            Start-Sleep -Seconds 1
        }
        throw 'Could not confirm the new API owns port 5000. Refusing to test a stale listener.'
    }
    dotnet run --no-restore --no-build -c $configuration --project backend/Krikbuzz.Api
    if ($LASTEXITCODE -ne 0) { throw "API exited with code $LASTEXITCODE." }
} finally {
    foreach ($key in $previousEnvironment.Keys) { [Environment]::SetEnvironmentVariable($key,$previousEnvironment[$key],'Process') }
    Pop-Location
}



