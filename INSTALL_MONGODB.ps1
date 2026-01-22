# MongoDB Installation Helper Script for Windows
# Run this script in PowerShell (as Administrator)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MongoDB Installation Helper" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is already installed
Write-Host "Checking if MongoDB is installed..." -ForegroundColor Yellow
try {
    $mongodVersion = mongod --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ MongoDB is already installed!" -ForegroundColor Green
        Write-Host $mongodVersion
        Write-Host ""
        Write-Host "Checking if MongoDB service is running..." -ForegroundColor Yellow
        
        $service = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue
        if ($service) {
            if ($service.Status -eq "Running") {
                Write-Host "✅ MongoDB service is running!" -ForegroundColor Green
            } else {
                Write-Host "⚠️  MongoDB service is not running. Starting..." -ForegroundColor Yellow
                Start-Service -Name "MongoDB"
                Write-Host "✅ MongoDB service started!" -ForegroundColor Green
            }
        } else {
            Write-Host "⚠️  MongoDB service not found. You may need to start MongoDB manually." -ForegroundColor Yellow
        }
        
        Write-Host ""
        Write-Host "Testing connection..." -ForegroundColor Yellow
        try {
            $connection = Test-NetConnection -ComputerName localhost -Port 27017 -WarningAction SilentlyContinue
            if ($connection.TcpTestSucceeded) {
                Write-Host "✅ MongoDB is accessible on port 27017!" -ForegroundColor Green
            } else {
                Write-Host "⚠️  Cannot connect to MongoDB on port 27017" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "⚠️  Could not test connection" -ForegroundColor Yellow
        }
        
        Write-Host ""
        Write-Host "Your MongoDB connection string:" -ForegroundColor Cyan
        Write-Host "mongodb://localhost:27017/whatsapp-injaaz" -ForegroundColor White
        exit 0
    }
} catch {
    Write-Host "MongoDB is not installed." -ForegroundColor Red
}

Write-Host ""
Write-Host "MongoDB Installation Options:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Option 1: Manual Installation (Recommended)" -ForegroundColor Yellow
Write-Host "  1. Download from: https://www.mongodb.com/try/download/community" -ForegroundColor White
Write-Host "  2. Select: Windows, MSI package" -ForegroundColor White
Write-Host "  3. Install with 'Install as Service' option checked" -ForegroundColor White
Write-Host "  4. Run this script again to verify" -ForegroundColor White
Write-Host ""

# Check for Chocolatey
Write-Host "Checking for Chocolatey..." -ForegroundColor Yellow
$chocoInstalled = Get-Command choco -ErrorAction SilentlyContinue
if ($chocoInstalled) {
    Write-Host "✅ Chocolatey is installed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Option 2: Install via Chocolatey" -ForegroundColor Yellow
    Write-Host "  Run: choco install mongodb" -ForegroundColor White
    Write-Host ""
    $installChoco = Read-Host "Would you like to install MongoDB via Chocolatey now? (y/n)"
    if ($installChoco -eq "y" -or $installChoco -eq "Y") {
        Write-Host "Installing MongoDB via Chocolatey..." -ForegroundColor Yellow
        choco install mongodb -y
        Write-Host "✅ Installation complete! Please restart your terminal and run this script again." -ForegroundColor Green
    }
} else {
    Write-Host "Chocolatey is not installed." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To install Chocolatey:" -ForegroundColor Cyan
    Write-Host "  Run PowerShell as Administrator and execute:" -ForegroundColor White
    Write-Host "  Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))" -ForegroundColor Gray
}

Write-Host ""
Write-Host "After installation:" -ForegroundColor Cyan
Write-Host "  1. MongoDB will run as a Windows service automatically" -ForegroundColor White
Write-Host "  2. Update your .env file with: MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz" -ForegroundColor White
Write-Host "  3. Run: npm run seed" -ForegroundColor White
Write-Host "  4. Start your server: npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "For detailed instructions, see: MONGODB_WINDOWS_SETUP.md" -ForegroundColor Cyan
