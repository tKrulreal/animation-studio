$ErrorActionPreference = 'Stop'
$StudioUrl = 'http://127.0.0.1:3210'
try {
  $StudioHealth = Invoke-RestMethod -Uri "$StudioUrl/api/health" -TimeoutSec 2
  if ($StudioHealth.app -ne 'animation-studio') { throw 'Port 3210 khong phai Animation Studio.' }
  $StudioSession = Invoke-RestMethod -Uri "$StudioUrl/api/bootstrap" -TimeoutSec 15
  Invoke-RestMethod -Uri "$StudioUrl/api/shutdown" -Method Post -Headers @{'X-Studio-Token'=$StudioSession.token} -TimeoutSec 5 | Out-Null
  Write-Output 'Studio dang dung va huy tien trinh con. Cong viec co the tiep tuc khi mo lai.'
} catch { Write-Error $_; exit 1 }
