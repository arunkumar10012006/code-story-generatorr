$root = "c:\Users\ELCOT\Desktop\a"
$backendLogOut = Join-Path $root "backend\run.out.log"
$backendLogErr = Join-Path $root "backend\run.err.log"
$frontLogOut = Join-Path $root "frontend\run.out.log"
$frontLogErr = Join-Path $root "frontend\run.err.log"

Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

$backend = Start-Process node -ArgumentList "server.js" -WorkingDirectory (Join-Path $root "backend") -RedirectStandardOutput $backendLogOut -RedirectStandardError $backendLogErr -PassThru
$frontend = Start-Process node -ArgumentList "server.js" -WorkingDirectory (Join-Path $root "frontend") -RedirectStandardOutput $frontLogOut -RedirectStandardError $frontLogErr -PassThru

Start-Sleep -Seconds 2
Write-Host "Backend PID: $($backend.Id)"
Write-Host "Frontend PID: $($frontend.Id)"
Write-Host "Frontend URL: http://localhost:5500"
Write-Host "Backend URL: http://localhost:5000"
