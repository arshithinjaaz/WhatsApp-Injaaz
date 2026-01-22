# Fix Port Already in Use Error

## Problem
```
Error: listen EADDRINUSE: address already in use :::3000
```

This means port 3000 is already being used by another process.

## Quick Fix

### Option 1: Kill the Process Using Port 3000

**Find the process:**
```powershell
netstat -ano | findstr :3000
```

**Kill the process (replace PID with actual process ID):**
```powershell
Stop-Process -Id <PID> -Force
```

**Or in one command:**
```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force
```

### Option 2: Use a Different Port

Update your `.env` file:
```env
PORT=3001
```

Then update `frontend/vite.config.js` proxy to point to port 3001.

### Option 3: Find and Kill Node Processes

```powershell
# Find all Node processes
Get-Process node -ErrorAction SilentlyContinue

# Kill all Node processes (be careful!)
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

## Prevention

Always stop your server properly:
- Press `Ctrl + C` in the terminal running the server
- Or close the terminal window

## Verify Port is Free

```powershell
Test-NetConnection -ComputerName localhost -Port 3000
```

If it says "TcpTestSucceeded: False", the port is free.
