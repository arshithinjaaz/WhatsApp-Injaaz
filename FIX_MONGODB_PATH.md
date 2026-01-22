# Fix MongoDB PATH Issue on Windows

## Problem
MongoDB is installed but `mongod` command is not recognized. This means MongoDB is not in your system PATH.

## Quick Fix

### Option 1: Restart Your Terminal (Easiest)

After installing MongoDB, you need to **restart your terminal/PowerShell** for PATH changes to take effect.

1. Close all PowerShell/Command Prompt windows
2. Open a **new** PowerShell window
3. Try: `mongod --version`

If it still doesn't work, try Option 2.

---

### Option 2: Add MongoDB to PATH Manually

1. **Find MongoDB Installation Path**
   - Usually: `C:\Program Files\MongoDB\Server\7.0\bin`
   - Or: `C:\Program Files\MongoDB\Server\6.0\bin`
   - Check your installed version

2. **Add to PATH**
   - Press `Win + X` → **System** → **Advanced system settings**
   - Click **Environment Variables**
   - Under **System variables**, find **Path** → Click **Edit**
   - Click **New** → Add: `C:\Program Files\MongoDB\Server\7.0\bin`
     (Replace `7.0` with your version)
   - Click **OK** on all windows
   - **Restart your terminal**

3. **Verify**
   ```powershell
   mongod --version
   ```

---

### Option 3: Use Full Path (Temporary)

If you need to use MongoDB immediately without changing PATH:

```powershell
# Find your MongoDB version first
Get-ChildItem "C:\Program Files\MongoDB\Server" -Directory

# Then use full path (replace 7.0 with your version)
& "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --version
```

---

## Verify MongoDB Service is Running

Even if PATH isn't set, MongoDB service should be running:

```powershell
# Check service status
Get-Service MongoDB

# If not running, start it
Start-Service MongoDB
```

---

## Test Connection

Once PATH is fixed or service is running:

1. **Test MongoDB Shell:**
   ```powershell
   mongosh
   ```

2. **Or use full path:**
   ```powershell
   & "C:\Program Files\MongoDB\Server\7.0\bin\mongosh.exe"
   ```

3. **In MongoDB shell, test:**
   ```javascript
   show dbs
   exit
   ```

---

## Quick Test Script

Run this to find and add MongoDB to PATH:

```powershell
# Find MongoDB installation
$mongoPaths = @(
    "C:\Program Files\MongoDB\Server",
    "C:\Program Files (x86)\MongoDB\Server",
    "C:\MongoDB"
)

$found = $false
foreach ($basePath in $mongoPaths) {
    if (Test-Path $basePath) {
        $versions = Get-ChildItem $basePath -Directory | Sort-Object Name -Descending
        if ($versions) {
            $latest = $versions[0]
            $binPath = Join-Path $latest.FullName "bin"
            if (Test-Path $binPath) {
                Write-Host "Found MongoDB at: $binPath" -ForegroundColor Green
                Write-Host "Add this to PATH: $binPath" -ForegroundColor Yellow
                $found = $true
                break
            }
        }
    }
}

if (-not $found) {
    Write-Host "MongoDB not found in common locations." -ForegroundColor Red
    Write-Host "Please check your installation." -ForegroundColor Yellow
}
```

---

## For Your Application

**Good news:** Your application doesn't need `mongod` command! It connects via connection string.

As long as:
1. ✅ MongoDB service is running
2. ✅ Your `.env` has: `MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz`

Your app will work even if `mongod` command isn't in PATH!

---

## Next Steps

1. **Check if MongoDB service is running:**
   ```powershell
   Get-Service MongoDB
   ```

2. **If service is running, test your app:**
   ```bash
   npm run dev
   ```

3. **If service is NOT running, start it:**
   ```powershell
   Start-Service MongoDB
   ```

4. **Verify connection in your app:**
   - Start server: `npm run dev`
   - Should see: `✅ MongoDB connected successfully`

---

## Summary

- **For using `mongod` command**: Add MongoDB bin folder to PATH
- **For your application**: Just ensure MongoDB service is running
- **Service check**: `Get-Service MongoDB`
- **Start service**: `Start-Service MongoDB` (as Administrator if needed)
