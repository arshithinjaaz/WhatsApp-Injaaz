# Stop all Node.js processes
# Use this if you have multiple Node processes running

Write-Host "Finding all Node.js processes..." -ForegroundColor Yellow

$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue

if ($nodeProcesses) {
    Write-Host "Found $($nodeProcesses.Count) Node.js process(es):" -ForegroundColor Yellow
    $nodeProcesses | ForEach-Object {
        Write-Host "  - PID: $($_.Id) | Started: $($_.StartTime)" -ForegroundColor Gray
    }
    
    Write-Host "`nStopping all Node.js processes..." -ForegroundColor Yellow
    $nodeProcesses | Stop-Process -Force
    
    Start-Sleep -Seconds 2
    Write-Host "✅ All Node.js processes stopped!" -ForegroundColor Green
    Write-Host "`nYou can now start your servers fresh." -ForegroundColor Cyan
} else {
    Write-Host "✅ No Node.js processes found running." -ForegroundColor Green
}

Write-Host "`nPort status:" -ForegroundColor Cyan
$port3000 = Test-NetConnection -ComputerName localhost -Port 3000 -InformationLevel Quiet -WarningAction SilentlyContinue
$port3001 = Test-NetConnection -ComputerName localhost -Port 3001 -InformationLevel Quiet -WarningAction SilentlyContinue

Write-Host "  Port 3000 (Backend): $(if ($port3000) { 'IN USE' } else { 'FREE' })" -ForegroundColor $(if ($port3000) { 'Yellow' } else { 'Green' })
Write-Host "  Port 3001 (Frontend): $(if ($port3001) { 'IN USE' } else { 'FREE' })" -ForegroundColor $(if ($port3001) { 'Yellow' } else { 'Green' })
