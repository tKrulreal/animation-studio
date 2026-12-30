. "$PSScriptRoot\Environment.ps1"
foreach ($StudioTool in 'git','node','npm','python','uv','ffmpeg','ffprobe') {
  if (-not (Get-Command $StudioTool -ErrorAction SilentlyContinue)) { throw "Thiếu $StudioTool trong PATH." }
}
$StudioProvenance = Get-Content 'docs/provenance.json' -Raw | ConvertFrom-Json
foreach ($StudioRepo in @(@{Name='cstack';Folder='_vendor/cstack'},@{Name='remotion-skills';Folder='_vendor/remotion-skills'},@{Name='vieneu';Folder='_vendor/VieNeu-TTS'})) {
  $StudioRecord = $StudioProvenance.repos.($StudioRepo.Name)
  if (-not (Test-Path -LiteralPath $StudioRepo.Folder)) {
    & git clone $StudioRecord.url $StudioRepo.Folder
    if ($LASTEXITCODE -ne 0) { throw 'Clone upstream thất bại.' }
    & git -C $StudioRepo.Folder checkout --detach $StudioRecord.commit
    if ($LASTEXITCODE -ne 0) { throw 'Checkout revision thất bại.' }
  }
  $StudioActual = & git -C $StudioRepo.Folder rev-parse HEAD
  if ($StudioActual -ne $StudioRecord.commit) { throw "Revision khác với manifest: $($StudioRepo.Folder); không tự ghi đè checkout." }
}
& npm ci --ignore-scripts --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm ci thất bại.' }
if (-not (Test-Path '.venv/Scripts/python.exe')) {
  & uv venv --python python .venv
  if ($LASTEXITCODE -ne 0) { throw 'Tạo venv thất bại.' }
}
& uv pip sync --python .venv/Scripts/python.exe docs/python-lock.txt
if ($LASTEXITCODE -ne 0) { throw 'Cài Python dependencies thất bại.' }
& .venv/Scripts/python.exe tools/check_models.py
if ($LASTEXITCODE -ne 0) { throw 'Model local thiếu hoặc không đúng hash. Dừng, không tải tự động.' }
Write-Host 'Setup xong. Chạy tools\Prepare-Episode.ps1 và tools\Start-Studio.ps1.'
