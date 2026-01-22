# Quick Start Guide - WhatsApp Injaaz

## Prerequisites Check

Before starting, make sure you have:
- ✅ Node.js installed
- ✅ MongoDB running locally (or MongoDB Atlas connection)
- ✅ All dependencies installed

---

## Step-by-Step: Running the Application

### Step 1: Start MongoDB

**If MongoDB is installed locally:**
- MongoDB should be running as a Windows service automatically
- To verify: Open Services (Win + R → `services.msc`) → Find "MongoDB" → Should be "Running"
- If not running: Right-click → Start

**Or check if it's running:**
```powershell
Get-Service MongoDB
```

**If using MongoDB Atlas:**
- Make sure your `.env` file has the Atlas connection string
- No local setup needed

---

### Step 2: Verify Environment Setup

Make sure you have a `.env` file in the root directory (`d:\Work\WhatsApp-Injaaz\.env`):

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
JWT_SECRET=test-secret-key-change-in-production-12345
JWT_EXPIRE=7d
TEST_MODE=true
```

---

### Step 3: Seed the Database (First Time Only)

If you haven't seeded the database yet:

```bash
cd d:\Work\WhatsApp-Injaaz
npm run seed
```

This creates:
- Test user: `admin@test.com` / `admin123`
- Sample contacts, tags, broadcasts, messages, and tickets

**You only need to run this once!**

---

### Step 4: Start Backend Server

Open a terminal/PowerShell:

```bash
cd d:\Work\WhatsApp-Injaaz
npm run dev
```

**You should see:**
```
✅ MongoDB connected successfully
🚀 Server running on port 3000
📱 WhatsApp Injaaz API ready
```

**Keep this terminal open!** The server needs to keep running.

---

### Step 5: Start Frontend Dashboard

Open a **NEW** terminal/PowerShell window:

```bash
cd d:\Work\WhatsApp-Injaaz\frontend
npm install  # Only needed first time
npm run dev
```

**You should see:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: use --host to expose
```

---

### Step 6: Access the Dashboard

1. Open your web browser
2. Go to: **http://localhost:3001**
3. You'll see the login page

**Login Credentials:**
- Email: `admin@test.com`
- Password: `admin123`

---

## Complete Command Summary

### Terminal 1 (Backend):
```bash
cd d:\Work\WhatsApp-Injaaz
npm run dev
```

### Terminal 2 (Frontend):
```bash
cd d:\Work\WhatsApp-Injaaz\frontend
npm run dev
```

### Browser:
```
http://localhost:3001
```

---

## Troubleshooting

### Issue: Port 3000 already in use

**Solution:**
```powershell
# Find and kill the process
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force

# Then start server again
npm run dev
```

### Issue: MongoDB connection error

**Solution:**
1. Check if MongoDB service is running:
   ```powershell
   Get-Service MongoDB
   ```
2. If not running, start it:
   ```powershell
   Start-Service MongoDB
   ```
3. Verify `.env` has correct `MONGODB_URI`

### Issue: Frontend can't connect to backend

**Solution:**
1. Make sure backend is running on port 3000
2. Check `frontend/vite.config.js` has proxy configured
3. Check browser console for errors

### Issue: Login fails

**Solution:**
1. Make sure you ran `npm run seed` to create test user
2. Verify backend is running
3. Check browser console for API errors

---

## Application Structure

```
WhatsApp-Injaaz/
├── Backend (Port 3000)
│   ├── API endpoints
│   ├── Database connection
│   └── WhatsApp service
│
└── Frontend (Port 3001)
    ├── React dashboard
    ├── Login page
    └── All management pages
```

---

## What You Can Do Now

Once logged in, you can:

1. **Dashboard** - View statistics and overview
2. **Contacts** - Manage 20 test contacts
3. **Tags** - Organize contacts with tags
4. **Broadcasts** - Create and send campaigns
5. **Messages** - View message history
6. **Tickets** - Manage support tickets
7. **Team Inbox** - Handle conversations
8. **Analytics** - View performance charts

---

## Stopping the Application

**To stop:**
1. In backend terminal: Press `Ctrl + C`
2. In frontend terminal: Press `Ctrl + C`

**Or kill all Node processes:**
```powershell
Get-Process node | Stop-Process -Force
```

---

## Next Steps After Testing

1. ✅ Test all dashboard features
2. ✅ Verify everything works
3. ⚠️ Get WhatsApp Business API credentials
4. ⚠️ Set `TEST_MODE=false` in `.env`
5. ⚠️ Deploy to production
6. ⚠️ Go live!

---

## Quick Reference

| Component | Port | URL | Status |
|-----------|------|-----|--------|
| Backend API | 3000 | http://localhost:3000 | Running when you see "Server running" |
| Frontend Dashboard | 3001 | http://localhost:3001 | Running when you see "Local: http://localhost:3001" |
| MongoDB | 27017 | localhost:27017 | Running as Windows service |

---

**That's it! You're ready to test your WhatsApp Broadcast Application! 🚀**
