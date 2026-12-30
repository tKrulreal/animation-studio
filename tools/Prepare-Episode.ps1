. "$PSScriptRoot\Environment.ps1"
& .venv\Scripts\python.exe tools/prepare_episode.py ep001
if ($LASTEXITCODE -ne 0) { throw 'Tạo audio hoặc timing thất bại.' }
