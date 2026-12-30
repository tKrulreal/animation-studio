. "$PSScriptRoot\Environment.ps1"
& npm run studio
if ($LASTEXITCODE -ne 0) { throw 'Không khởi động được Remotion Studio.' }
