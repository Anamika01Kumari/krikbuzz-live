$ErrorActionPreference = 'Stop'
if (Test-Path .env) { throw 'Existing .env preserved. Edit it directly.' }
function New-KrikbuzzSecret {
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    return [BitConverter]::ToString($bytes).Replace('-', '')
}
$lines = foreach ($line in Get-Content .env.example) {
    if ($line -match '^(MYSQL_PASSWORD|MYSQL_ROOT_PASSWORD|Jwt__Key)=$') {
        $line + (New-KrikbuzzSecret)
    } else { $line }
}
New-Item -ItemType File -Path .env -Value ($lines -join [Environment]::NewLine) | Out-Null
Write-Output 'Created local .env. Add Gemini, admin and push settings as needed.'
