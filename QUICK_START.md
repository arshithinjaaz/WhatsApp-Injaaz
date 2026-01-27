# Quick Start - WhatsApp Injaaz

**Get the app running in 3 steps!**

---

## Step 1: Install & Configure

```bash
# Install dependencies
npm install
cd frontend && npm install && cd ..

# Copy environment file
copy .env.example .env

# Edit .env - set minimum required:
# MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
# JWT_SECRET=your-secret-key-here
```

---

## Step 2: Start MongoDB

**Windows:**
```powershell
Get-Service MongoDB  # Check if running
Start-Service MongoDB # Start if needed
```

**Or use MongoDB Atlas** - just update `MONGODB_URI` in `.env`

---

## Step 3: Start the App

**Option A: Start Everything Together (Recommended) ⭐**

```bash
npm run seed        # First time only - creates test user
npm run dev:all     # Starts both backend + frontend together!
```

**Option B: Start Separately (If you prefer)**

**Terminal 1 (Backend):**
```bash
npm run seed    # First time only - creates test user
npm run dev     # Start backend (port 3000)
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev     # Start frontend (port 3001)
```

**Browser:**
```
http://localhost:3001
Login: admin@test.com / admin123
```

**Admin Credentials:**
- **Seed Script:** `admin@test.com` / `admin123`
- **Create Admin:** `admin@injaaz.com` / `admin123`

See [ADMIN_CREDENTIALS.md](./ADMIN_CREDENTIALS.md) for details.

---

## That's It! 🎉

**Need help?** See [docs/START_APPLICATION.md](./docs/START_APPLICATION.md) for detailed guide.

---

## Production Setup

**Wipe test data and configure production credentials:**

```bash
npm run wipe-all              # Remove all test data
npm run configure-production  # Configure Meta WhatsApp credentials
npm run dev                   # Restart server
```

See [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md) for complete guide.

---

## Database Commands

**Check database:** `npm run check-db`  
**Create admin:** `npm run create-admin` (creates admin account)  
**Clean test data:** `npm run cleanup` (keeps admin user)  
**Wipe everything:** `npm run wipe-all` (removes all data)  
**Reseed database:** `npm run seed` (creates test user + sample data)
