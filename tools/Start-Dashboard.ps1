param([switch]$NoOpen)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'Environment.ps1')
$StudioUrl = 'http://127.0.0.1:3210'
$NodePath = (Get-Command node -ErrorAction Stop).Source
$CodexCommand = Get-Command codex -ErrorAction SilentlyContinue
if ($CodexCommand) { $env:STUDIO_CODEX_BIN = $CodexCommand.Source }
elseif (-not $env:STUDIO_CODEX_BIN) {
  $StudioCodexApp = Get-AppxPackage -Name OpenAI.Codex -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($StudioCodexApp) {
    $StudioCodexBin = Join-Path $StudioCodexApp.InstallLocation 'app/resources/codex.exe'
    if (Test-Path -LiteralPath $StudioCodexBin) { $env:STUDIO_CODEX_BIN = $StudioCodexBin }
  }
}
$NodeMajor = [int]((& $NodePath --version).TrimStart('v').Split('.')[0])
if ($NodeMajor -lt 24) { throw 'Dashboard can Node.js 24+ (SQLite local).' }
try {
  $StudioHealth = Invoke-RestMethod -Uri "$StudioUrl/api/health" -TimeoutSec 2
  if ($StudioHealth.app -eq 'animation-studio') {
    if (-not $NoOpen) { Start-Process -FilePath $StudioUrl }
    Write-Output "Animation Studio dang chay: $StudioUrl"
    exit 0
  }
} catch { }
if (-not (Test-Path -LiteralPath (Join-Path $StudioRoot 'node_modules/vite'))) {
  throw 'Thieu package. Chay tools/Setup.ps1 hoac npm ci truoc.'
}
& npm.cmd run build:dashboard
if ($LASTEXITCODE -ne 0) { throw 'Khong build duoc dashboard. Xem loi o tren.' }
$StudioData = Join-Path $StudioRoot 'studio-data'
New-Item -ItemType Directory -Path $StudioData -Force | Out-Null
$StudioLogStamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$StudioServerFile = Join-Path $StudioRoot 'studio/server.mjs'
$StudioServer = Start-Process -FilePath $NodePath -ArgumentList ('"' + $StudioServerFile + '"') -WorkingDirectory $StudioRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $StudioData "server-$StudioLogStamp.out.log") -RedirectStandardError (Join-Path $StudioData "server-$StudioLogStamp.err.log") -PassThru
Set-Content -LiteralPath (Join-Path $StudioData 'server.pid') -Value $StudioServer.Id
$StudioReady = $false
for ($StudioAttempt = 0; $StudioAttempt -lt 40; $StudioAttempt++) {
  try {
    $StudioHealth = Invoke-RestMethod -Uri "$StudioUrl/api/health" -TimeoutSec 1
    if ($StudioHealth.app -eq 'animation-studio') { $StudioReady = $true; break }
  } catch { }
  if ($StudioServer.HasExited) { break }
  Start-Sleep -Milliseconds 250
}
if (-not $StudioReady) { throw "Khong khoi dong duoc Studio. Xem log tai $StudioData" }
if (-not $NoOpen) { Start-Process -FilePath $StudioUrl }
Write-Output "Animation Studio: $StudioUrl"
