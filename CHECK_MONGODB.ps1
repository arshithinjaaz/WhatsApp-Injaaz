# MongoDB Installation Checker
# Run this script to check MongoDB status

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MongoDB Installation Checker" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB service exists
Write-Host "1. Checking MongoDB Service..." -ForegroundColor Yellow
$services = Get-Service -Name "*mongo*" -ErrorAction SilentlyContinue
if ($services) {
    foreach ($service in $services) {
        Write-Host "   Found: $($service.Name) - Status: $($service.Status)" -ForegroundColor $(if ($service.Status -eq 'Running') { 'Green' } else { 'Yellow' })
        if ($service.Status -ne 'Running') {
            Write-Host "   ⚠️  Service is not running. Starting..." -ForegroundColor Yellow
            try {
                Start-Service -Name $service.Name
                Write-Host "   ✅ Service started!" -ForegroundColor Green
            } catch {
                Write-Host "   ❌ Could not start service. Run PowerShell as Administrator." -ForegroundColor Red
            }
        }
    }
} else {
    Write-Host "   ⚠️  MongoDB service not found" -ForegroundColor Yellow
}

Write-Host ""

# Check MongoDB installation paths
Write-Host "2. Checking MongoDB Installation..." -ForegroundColor Yellow
$mongoPaths = @(
    "C:\Program Files\MongoDB\Server",
    "C:\Program Files (x86)\MongoDB\Server",
    "C:\MongoDB",
    "$env:ProgramFiles\MongoDB\Server"
)

$found = $false
foreach ($basePath in $mongoPaths) {
    if (Test-Path $basePath) {
        Write-Host "   ✅ Found MongoDB directory: $basePath" -ForegroundColor Green
        $versions = Get-ChildItem $basePath -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending
        if ($versions) {
            foreach ($version in $versions) {
                $binPath = Join-Path $version.FullName "bin"
                if (Test-Path $binPath) {
                    Write-Host "      Version: $($version.Name)" -ForegroundColor Cyan
                    Write-Host "      Bin path: $binPath" -ForegroundColor Cyan
                    
                    # Check for mongod.exe
                    $mongodExe = Join-Path $binPath "mongod.exe"
                    if (Test-Path $mongodExe) {
                        Write-Host "      ✅ mongod.exe found" -ForegroundColor Green
                        $found = $true
                    }
                    
                    # Check for mongosh.exe
                    $mongoshExe = Join-Path $binPath "mongosh.exe"
                    if (Test-Path $mongoshExe) {
                        Write-Host "      ✅ mongosh.exe found" -ForegroundColor Green
                    }
                }
            }
        }
    }
}

if (-not $found) {
    Write-Host "   ❌ MongoDB not found in common installation paths" -ForegroundColor Red
    Write-Host "   Please check if MongoDB was installed correctly." -ForegroundColor Yellow
}

Write-Host ""

# Check if port 27017 is listening
Write-Host "3. Checking MongoDB Port (27017)..." -ForegroundColor Yellow
try {
    $connection = Test-NetConnection -ComputerName localhost -Port 27017 -InformationLevel Quiet -WarningAction SilentlyContinue
    if ($connection) {
        Write-Host "   ✅ Port 27017 is open - MongoDB is likely running!" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Port 27017 is not accessible" -ForegroundColor Yellow
        Write-Host "   MongoDB may not be running" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ⚠️  Could not test port connection" -ForegroundColor Yellow
}

Write-Host ""

# Test connection string
Write-Host "4. Connection String for Your App:" -ForegroundColor Yellow
Write-Host "   mongodb://localhost:27017/whatsapp-injaaz" -ForegroundColor White
Write-Host ""

# Recommendations
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Recommendations:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if (-not $found) {
    Write-Host "1. MongoDB may not be installed correctly" -ForegroundColor Yellow
    Write-Host "   Download from: https://www.mongodb.com/try/download/community" -ForegroundColor White
    Write-Host "   Make sure to check 'Install as Service' during installation" -ForegroundColor White
} else {
    Write-Host "✅ MongoDB appears to be installed" -ForegroundColor Green
    Write-Host ""
    Write-Host "To add MongoDB to PATH:" -ForegroundColor Yellow
    Write-Host "1. Press Win + X → System → Advanced system settings" -ForegroundColor White
    Write-Host "2. Click 'Environment Variables'" -ForegroundColor White
    Write-Host "3. Under 'System variables', find 'Path' → Edit" -ForegroundColor White
    Write-Host "4. Add: C:\Program Files\MongoDB\Server\7.0\bin" -ForegroundColor White
    Write-Host "   (Replace 7.0 with your version)" -ForegroundColor White
    Write-Host "5. Restart your terminal" -ForegroundColor White
}

Write-Host ""
Write-Host "For your application:" -ForegroundColor Yellow
Write-Host "✅ You don't need 'mongod' command - just ensure service is running" -ForegroundColor Green
Write-Host "✅ Your app connects via: mongodb://localhost:27017/whatsapp-injaaz" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Ensure MongoDB service is running" -ForegroundColor White
Write-Host "2. Update .env file with connection string" -ForegroundColor White
Write-Host "3. Run: npm run dev" -ForegroundColor White
Write-Host "4. Should see: ✅ MongoDB connected successfully" -ForegroundColor White
