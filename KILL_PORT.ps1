# Quick script to kill process on port 3000
# Usage: .\KILL_PORT.ps1

Write-Host "Finding process on port 3000..." -ForegroundColor Yellow

$connection = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue

if ($connection) {
    $processId = $connection.OwningProcess
    $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
    
    if ($process) {
        Write-Host "Found: $($process.ProcessName) (PID: $processId)" -ForegroundColor Yellow
        Write-Host "Stopping process..." -ForegroundColor Yellow
        
        Stop-Process -Id $processId -Force
        Start-Sleep -Seconds 2
        
        Write-Host "✅ Process stopped! Port 3000 is now free." -ForegroundColor Green
    } else {
        Write-Host "⚠️ Process not found" -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ Port 3000 is already free!" -ForegroundColor Green
}
