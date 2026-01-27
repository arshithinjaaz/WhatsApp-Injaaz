# Single Deployment Guide - Backend + Frontend Together

This guide shows how to deploy both backend and frontend as **ONE service** on Render.

---

## ✅ Advantages of Single Deployment

- ✅ **One service** instead of two
- ✅ **One URL** for everything
- ✅ **Simpler setup** - no need to configure CORS
- ✅ **Easier to manage** - one deployment to update
- ✅ **Cost effective** - one service instead of two

---

## How It Works

1. **Build Process:**
   - Render runs `npm install` (installs backend dependencies)
   - Render runs `postinstall` script → builds frontend
   - Frontend is built into `frontend/dist/`

2. **Server:**
   - Backend serves API at `/api/*`
   - Backend serves frontend static files from `frontend/dist/`
   - All non-API routes serve React app (for React Router)

3. **Result:**
   - One URL: `https://whatsapp-injaaz.onrender.com`
   - Frontend: `https://whatsapp-injaaz.onrender.com/`
   - API: `https://whatsapp-injaaz.onrender.com/api/*`

---

## Step 1: Update Your Code

The code has been updated to:
- ✅ Serve frontend static files from backend
- ✅ Build frontend automatically before starting
- ✅ Handle React Router routes correctly

**Just push your code to GitHub!**

---

## Step 2: Deploy on Render

### Create ONE Web Service:

1. **Go to Render Dashboard:** https://dashboard.render.com
2. **Click:** "New +" → "Web Service"
3. **Connect Repository:**
   - Connect your GitHub account
   - Select repository: `WhatsApp-Injaaz`
   - Click "Connect"

### Configure Settings:

| Setting | Value |
|---------|-------|
| **Name** | `whatsapp-injaaz` |
| **Region** | `Singapore` (or closest) |
| **Branch** | `main` |
| **Root Directory** | (leave empty) |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

**Important:** 
- Build Command: `npm install` (this will also build frontend via `postinstall`)
- Start Command: `npm start` (starts backend server)

### Add Environment Variables:

Add all backend environment variables (same as before):

```
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://whatsapp-injaaz-admin:mgq8zx0P714NWErX@cluster0.vny8bhn.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
JWT_SECRET=your-secret-key-change-this
JWT_EXPIRE=7d
WHATSAPP_PROVIDER=meta
WHATSAPP_API_TOKEN=your-token
WHATSAPP_PHONE_NUMBER_ID=1013266191865818
WHATSAPP_BUSINESS_ACCOUNT_ID=1381529380652254
WHATSAPP_APP_SECRET=your-secret
WEBHOOK_VERIFY_TOKEN=whatsapp-injaaz-webhook-secure-token-2025-xyz789
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Note:** You DON'T need `VITE_API_URL` anymore! Frontend uses `/api` (same domain).

### Deploy:

1. **Click:** "Create Web Service"
2. **Wait for deployment** (5-10 minutes)
3. **Done!** One URL for everything

---

## Step 3: Configure Webhook

After deployment:

1. **Go to Meta Dashboard** → WhatsApp → Configuration → Webhook
2. **Callback URL:** `https://whatsapp-injaaz.onrender.com/api/webhook`
3. **Verify token:** `whatsapp-injaaz-webhook-secure-token-2025-xyz789`
4. **Click:** "Verify and save"
5. **Subscribe to:** `messages` and `message_status`

---

## How It Works Technically

### Build Process:
```
npm install
  ↓
postinstall script runs
  ↓
cd frontend && npm install && npm run build
  ↓
Frontend built to frontend/dist/
```

### Server Startup:
```
npm start
  ↓
node server.js
  ↓
Express serves:
  - /api/* → API routes
  - /* → Frontend static files (frontend/dist/)
```

### Request Flow:
```
User visits: https://whatsapp-injaaz.onrender.com/
  ↓
Express serves: frontend/dist/index.html
  ↓
React app loads
  ↓
API calls go to: /api/* (same domain, no CORS needed!)
```

---

## Testing

### Test Frontend:
```
https://whatsapp-injaaz.onrender.com/
```
Should show your React app!

### Test API:
```
https://whatsapp-injaaz.onrender.com/api/health
```
Should return: `{ "status": "ok" }`

### Test Webhook:
```
https://whatsapp-injaaz.onrender.com/api/webhook
```
Should handle webhook verification and events.

---

## Troubleshooting

### "Frontend not loading"

**Check:**
- ✅ Build completed successfully (check Render logs)
- ✅ `frontend/dist/` folder exists
- ✅ `index.html` exists in `frontend/dist/`

**Solution:**
- Check build logs in Render
- Verify `postinstall` script ran
- Check if frontend dependencies installed correctly

### "API calls failing"

**Check:**
- ✅ Frontend is using `/api` (not full URL)
- ✅ Backend routes are working
- ✅ Check browser console for errors

**Solution:**
- Frontend should use relative paths: `/api/...`
- No need for `VITE_API_URL` in single deployment

### "React Router routes not working"

**Check:**
- ✅ Catch-all route is configured in `server.js`
- ✅ All non-API routes serve `index.html`

**Solution:**
- Already configured! React Router will work automatically.

---

## Summary

✅ **One Deployment:**
- Backend + Frontend together
- One URL: `https://whatsapp-injaaz.onrender.com`
- Simpler setup
- No CORS issues
- Easier to manage

✅ **What Changed:**
- Server now serves frontend static files
- Build process includes frontend build
- Frontend uses `/api` (same domain)

✅ **Deployment:**
- One Web Service on Render
- No Static Site needed
- All environment variables in one place

---

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Deploy ONE Web Service on Render
3. ✅ Configure webhook with your Render URL
4. ✅ Test everything!

Your app is now deployed as a single service! 🎉
