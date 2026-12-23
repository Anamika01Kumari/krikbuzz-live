# Run from a network-enabled Windows PowerShell terminal on this development machine.
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if (!(Test-Path .env) -or !(Select-String -Quiet -Path .env -Pattern '^AI__ApiKey=\S+')) {
        throw 'Configure AI__ApiKey privately in the root .env first.'
    }
    $connection = [System.Net.Sockets.TcpClient]::new()
    try {
        if (!$connection.ConnectAsync('generativelanguage.googleapis.com',443).Wait(7000)) {
            throw 'Gemini connection timed out. The running API has not been changed.'
        }
    } finally { $connection.Dispose() }
    # Build the inactive configuration first so a compilation error cannot stop the live server.
    $release = Join-Path $PSScriptRoot 'backend\Krikbuzz.Api\bin\Release\net8.0\Krikbuzz.Api.exe'
    $usingRelease = @(Get-Process Krikbuzz.Api -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $release }).Count -gt 0
    $config = if ($usingRelease) { 'Debug' } else { 'Release' }
    dotnet build backend/Krikbuzz.sln -c $config --no-restore
    if ($LASTEXITCODE) { throw 'Build failed. Current API unchanged.' }
    & .\start-local-api.ps1 -Restart -Built -Background -UseRelease:(!$usingRelease)
    Write-Output 'API running. Testing genuine provider responses.'
    node tests/live-provider.mjs
    $provider = $LASTEXITCODE
    $oldEmail = $env:Admin__Email
    $oldPassword = $env:Admin__Password
    try {
    foreach ($line in Get-Content .env) {
        if ($line -match '^(Admin__Email|Admin__Password)=(.+)$') {
            [Environment]::SetEnvironmentVariable($Matches[1],$Matches[2],'Process')
        }
    }
    dotnet test backend/Krikbuzz.sln -c $config --no-restore --no-build
    $backend = $LASTEXITCODE
    } finally { $env:Admin__Email = $oldEmail; $env:Admin__Password = $oldPassword }
    if (!(Test-Path tests/e2e/node_modules/@playwright/test)) {
        npm.cmd --prefix tests/e2e install --no-audit --no-fund
        if ($LASTEXITCODE) { throw 'Playwright install failed.' }
    }
    $env:PREVIEW_PORT = '5174'
    if (5174 -notin [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port) {
        Start-Process -WindowStyle Hidden -WorkingDirectory "$PSScriptRoot\frontend" -FilePath node.exe -ArgumentList 'preview.mjs'
        Start-Sleep -Seconds 3
    }
    Set-Location tests/e2e
    npx.cmd playwright install chromium
    if ($LASTEXITCODE) { throw 'Chromium install failed.' }
    npx.cmd playwright test --output=../../.tools/connected-browser
    if ($LASTEXITCODE -or $provider -or $backend) { throw 'At least one verification failed. Review the individual results.' }
} finally { Pop-Location }


