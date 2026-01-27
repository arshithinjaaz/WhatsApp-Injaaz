# How to Start the WhatsApp Injaaz Application

This guide walks you through starting the application from scratch: backend API, frontend dashboard, and required services.

> **Quick Start?** See [QUICK_START.md](../QUICK_START.md) for a 3-step guide!

---

## Prerequisites

- **Node.js** (v16 or higher) and **npm**
- **MongoDB** — running locally (e.g. Windows service) or a MongoDB Atlas connection string
- **Redis** (optional) — used for message queues; the app can run without it in test mode

---

## 1. Get the Code and Install Dependencies

From the project root:

```bash
cd d:\Work\WhatsApp-Injaaz
npm install
```

Then install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

---

## 2. Configure Environment Variables

Copy the example env file and edit it:

```bash
copy .env.example .env
```

Edit `.env` in the project root. Minimum for local development:

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Backend port (default: `3000`) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGODB_URI` | **Yes** | MongoDB connection string, e.g. `mongodb://localhost:27017/whatsapp-injaaz` or an Atlas URL |
| `JWT_SECRET` | **Yes** | Secret for JWT tokens (use a long random string in production) |
| `JWT_EXPIRE` | No | Token expiry, e.g. `7d` |
| `TEST_MODE` | No | `true` = no real WhatsApp API calls, queue uses in-memory mode |
| `QUEUE_TEST_MODE` | No | `true` = run queues without Redis (alternative to `TEST_MODE` for queue only) |

For WhatsApp/Meta features, also set (see `INTEGRATION_GUIDE.md`):

- `WHATSAPP_PROVIDER=meta`
- `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_APP_SECRET`
- `WEBHOOK_VERIFY_TOKEN`

If you use Redis for queues (when not in test mode):

- `REDIS_HOST`, `REDIS_PORT` (defaults: `localhost`, `6379`), or `REDIS_URL` for hosted Redis (e.g. Upstash)

---

## 3. Start MongoDB

**Local MongoDB (Windows)**

- Ensure the MongoDB service is running (e.g. Services → “MongoDB”).
- Or in PowerShell: `Get-Service MongoDB` then `Start-Service MongoDB` if needed.

**MongoDB Atlas**

- Use your Atlas connection string in `MONGODB_URI` in `.env`. No local MongoDB needed.

---

## 4. Seed the Database (First Time Only)

Creates a test user and sample data:

```bash
npm run seed
```

Default test user: **Email** `admin@test.com`, **Password** `admin123`.

---

## 5. Start the Backend

In a terminal at the **project root**:

```bash
npm run dev
```

You should see messages like:

- `✅ Services loaded successfully`
- `✅ MongoDB connected successfully`
- `✅ Queue service initialized` (or “Test Mode” if no Redis / test mode)
- `✅ Scheduler service started`
- `✅ WhatsApp Injaaz API Server Started Successfully!`
- `🌐 Server running on: http://localhost:3000`

Leave this terminal open. The API and docs:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`
- Health: `http://localhost:3000/api/health`

---

## 6. Open the Application

1. In a browser, go to **http://localhost:3001**
2. Log in with admin credentials:

   **If you ran `npm run seed`:**
   - Email: `admin@test.com`
   - Password: `admin123`

   **If you ran `npm run create-admin`:**
   - Email: `admin@injaaz.com`
   - Password: `admin123`

**Note:** If you used `npm run dev:all`, both servers are already running!

**See [ADMIN_CREDENTIALS.md](../ADMIN_CREDENTIALS.md) for all admin account details.**

---

## Quick Reference

| Component | Port | URL |
|-----------|------|-----|
| Backend API | 3000 | http://localhost:3000 |
| API docs (Swagger) | 3000 | http://localhost:3000/api-docs |
| Frontend dashboard | 3001 | http://localhost:3001 |
| MongoDB (local) | 27017 | localhost:27017 |

**Commands in order:**

**Single Command (Recommended):**
```text
npm run dev:all  →  Opens http://localhost:3001
```

**Or Separate Terminals:**
```text
Terminal 1 (backend):  cd d:\Work\WhatsApp-Injaaz    →  npm run dev
Terminal 2 (frontend): cd d:\Work\WhatsApp-Injaaz\frontend  →  npm run dev
Browser:               http://localhost:3001
```

---

## Optional: Running Without Redis

The app uses Bull for queues. If Redis is not running and you don’t set `REDIS_URL` / Redis options:

- With **`TEST_MODE=true`** or **`QUEUE_TEST_MODE=true`** in `.env`, the queue service uses in-memory mode and **does not require Redis**.
- Without test mode, the backend will try Redis; if it fails, startup continues but queue behavior is limited. For full queue support, run Redis or use a hosted Redis and set `REDIS_HOST`/`REDIS_PORT` or `REDIS_URL`.

---

## Troubleshooting

**“Error loading services” on backend start**

- Run `npm install` in the project root so `bull`, `ioredis`, and other backend dependencies are installed.

**“MongoDB connection failed”**

- Check that MongoDB is running (`Get-Service MongoDB` on Windows).
- Confirm `MONGODB_URI` in `.env` is correct (and reachable for Atlas).

**Port 3000 or 3001 already in use**

- Stop the process using that port or change `PORT` in `.env` (backend) / `frontend/vite.config.js` (frontend).
- On Windows you can use the project’s `KILL_PORT.ps1` if available, or `Get-NetTCPConnection -LocalPort 3000` and stop the owning process.

**Frontend can’t reach the API**

- Ensure the backend is running on port 3000.
- The frontend uses the Vite proxy: requests to `/api` go to `http://localhost:3000`. Don’t change the backend port without updating `frontend/vite.config.js` proxy target.

**Login fails**

- Run `npm run seed` to create the test user.
- Ensure the backend is up and `MONGODB_URI` is correct.

**Seeing old data after cleaning the database**

- The frontend uses React Query which caches API responses. After running `npm run cleanup` or `npm run seed`, you may still see old data in the browser.
- **Solutions:**
  1. Hard refresh the browser: **Ctrl+Shift+R** (Windows/Linux) or **Cmd+Shift+R** (Mac)
  2. Close and reopen the browser tab
  3. Clear browser cache
  4. Verify database contents: Run `npm run check-db` to see what's actually in the database

---

## Database Management

**Check database contents:**

```bash
npm run check-db
```

This shows counts of all collections and sample records.

**Clean test data (keeps admin user):**

```bash
npm run cleanup
```

**Seed database with fresh test data:**

```bash
npm run seed
```

**Note:** The `seed` script clears ALL data (including users) and recreates everything. The `cleanup` script only removes test data but keeps the admin user.

---

## Stopping the Application

- In each terminal: **Ctrl+C**.
- To stop all Node processes (Windows):  
  `Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force`

---

## Related Docs

- **QUICK_START.md** — Short run-through and troubleshooting.
- **INTEGRATION_GUIDE.md** — WhatsApp/Meta credentials and `.env` for real API.
- **.env.example** — Full list of supported environment variables.
