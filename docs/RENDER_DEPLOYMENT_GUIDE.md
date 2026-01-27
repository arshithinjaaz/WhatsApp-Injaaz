# Render Deployment Guide - Complete Step-by-Step

This guide will help you deploy your WhatsApp Injaaz application to Render.

---

## Prerequisites

1. ✅ GitHub repository with your code pushed
2. ✅ MongoDB Atlas cluster set up and accessible
3. ✅ Render account (sign up at https://render.com - free tier available)
4. ✅ All environment variables ready

---

## Part 1: Deploy Backend (API Server)

### Step 1: Create Web Service

1. **Go to Render Dashboard:** https://dashboard.render.com
2. **Click:** "New +" → "Web Service"
3. **Connect Repository:**
   - Connect your GitHub account if not already connected
   - Select your repository: `WhatsApp-Injaaz`
   - Click "Connect"

### Step 2: Configure Backend Settings

**Basic Settings:**

| Setting | Value |
|---------|-------|
| **Name** | `whatsapp-injaaz-api` (or your preferred name) |
| **Region** | `Singapore` (or closest to your users) |
| **Branch** | `main` (or your main branch) |
| **Root Directory** | (leave empty - root of repo) |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` (upgrade later if needed) |

### Step 3: Add Environment Variables

Click "Add Environment Variable" and add each of these:

**Server Configuration:**
```
PORT=3000
```
(Render sets this automatically, but include as fallback)

```
NODE_ENV=production
```

**Database:**
```
MONGODB_URI=mongodb+srv://whatsapp-injaaz-admin:mgq8zx0P714NWErX@cluster0.vny8bhn.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
```
(Your Atlas connection string)

**JWT Authentication:**
```
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
```
(Generate a strong random string - different from local)

```
JWT_EXPIRE=7d
```

**WhatsApp API:**
```
WHATSAPP_PROVIDER=meta
```

```
WHATSAPP_API_TOKEN=EAFs6dvhjZA30BQpiYVOb6vSWBOmeO8wSb82ShVHrALrrDLADZCLzupZCCObpRQo4RKDf1HGeNkmE1pSAwnMwAZBKZByGlLloHLZBjwSDexQd77tmW5itZAA6GnRaadFHMYm6rBpVOkV62ZCcAqZBZBRChOx5Ue9URJvEuRvJfjk4syagqFrFIfyYVBa7f83oR0JcWZB6nRZBP9vqfQAmu8F08LThVXPx5IXBYvppALg2ycAZCHnhsJCBVNv5XRi57ZCoYR0ZAZCLgHwvCRuHTrKD0jV51skEI3VD
```

```
WHATSAPP_PHONE_NUMBER_ID=1013266191865818
```

```
WHATSAPP_BUSINESS_ACCOUNT_ID=1381529380652254
```

```
WHATSAPP_APP_SECRET=b3faa4a509039a3fc37d92339ac13db6
```

**Webhook:**
```
WEBHOOK_VERIFY_TOKEN=whatsapp-injaaz-webhook-secure-token-2025-xyz789
```

**Rate Limiting:**
```
RATE_LIMIT_WINDOW_MS=900000
```

```
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 4: Deploy Backend

1. **Click:** "Create Web Service"
2. **Wait for deployment** (5-10 minutes)
3. **Copy your backend URL** (e.g., `https://whatsapp-injaaz-api.onrender.com`)

**Important:** Save this URL - you'll need it for frontend and webhook configuration!

---

## Part 2: Deploy Frontend (React App)

### Step 1: Create Static Site

1. **In Render Dashboard:** Click "New +" → "Static Site"
2. **Connect Repository:**
   - Select the same repository: `WhatsApp-Injaaz`
   - Click "Connect"

### Step 2: Configure Frontend Settings

**Basic Settings:**

| Setting | Value |
|---------|-------|
| **Name** | `whatsapp-injaaz-frontend` |
| **Branch** | `main` (or your main branch) |
| **Root Directory** | `frontend` |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `frontend/dist` |

### Step 3: Add Environment Variables

**API URL:**
```
VITE_API_URL=https://whatsapp-injaaz-api.onrender.com
```
(Use your backend URL from Part 1, Step 4)

### Step 4: Deploy Frontend

1. **Click:** "Create Static Site"
2. **Wait for deployment** (3-5 minutes)
3. **Copy your frontend URL** (e.g., `https://whatsapp-injaaz-frontend.onrender.com`)

---

## Part 3: Configure Webhook in Meta Dashboard

After backend is deployed, configure webhook:

### Step 1: Get Your Backend URL

Your backend URL from Render (e.g., `https://whatsapp-injaaz-api.onrender.com`)

### Step 2: Configure in Meta Dashboard

1. **Go to:** Meta for Developers → Your App → WhatsApp → Configuration
2. **In Webhook section:**
   - **Callback URL:** `https://whatsapp-injaaz-api.onrender.com/api/webhook`
   - **Verify token:** `whatsapp-injaaz-webhook-secure-token-2025-xyz789`
   - **Click:** "Verify and save"
3. **Subscribe to Webhook Fields:**
   - ✅ `messages`
   - ✅ `message_status` (CRITICAL!)

---

## Part 4: Verify Deployment

### Test Backend

1. **Health Check:**
   ```
   GET https://your-api.onrender.com/api/health
   ```
   Should return: `{ "status": "ok" }`

2. **API Documentation:**
   ```
   https://your-api.onrender.com/api-docs
   ```

### Test Frontend

1. **Visit your frontend URL:**
   ```
   https://your-frontend.onrender.com
   ```

2. **Test Login:**
   - Use your existing credentials
   - Verify all features work

### Test Webhook

1. **Send a test message** from your app
2. **Check Render logs** for webhook status updates
3. **Verify message status** updates correctly

---

## Troubleshooting

### Backend Issues

**"Build failed"**
- Check build logs in Render dashboard
- Verify all dependencies are in `package.json`
- Check Node.js version compatibility

**"Application error"**
- Check logs in Render dashboard
- Verify all environment variables are set
- Check MongoDB Atlas network access includes Render IPs

**"Port already in use"**
- Render sets PORT automatically - don't hardcode it
- Ensure `server.js` uses `process.env.PORT || 3000`

### Frontend Issues

**"Build failed"**
- Check build logs
- Verify `VITE_API_URL` is set correctly
- Check for TypeScript/ESLint errors

**"API calls failing"**
- Verify `VITE_API_URL` points to correct backend URL
- Check CORS settings in backend
- Verify backend is running

**"Blank page"**
- Check browser console for errors
- Verify API URL is correct
- Check if routes are configured correctly

### Webhook Issues

**"Webhook verification failed"**
- Verify backend URL is accessible
- Check `WEBHOOK_VERIFY_TOKEN` matches Meta dashboard
- Check Render logs for verification requests

**"No status updates"**
- Verify `message_status` is subscribed in Meta dashboard
- Check Render logs for webhook events
- Verify webhook URL is correct

---

## Free Tier Limitations

**Important Notes:**

1. **Spin-down:** Free tier services spin down after 15 minutes of inactivity
   - First request after spin-down may take 30-60 seconds
   - Consider upgrading for production use

2. **Build Time:** Free tier has limited build minutes
   - Monitor usage in Render dashboard
   - Optimize builds if needed

3. **Bandwidth:** Free tier has bandwidth limits
   - Monitor usage
   - Upgrade if needed

---

## Post-Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Environment variables configured
- [ ] Webhook configured in Meta dashboard
- [ ] Webhook fields subscribed (`messages`, `message_status`)
- [ ] Health check endpoint working
- [ ] Login functionality working
- [ ] Database connection working
- [ ] Message sending working
- [ ] Webhook receiving status updates

---

## Updating Your Deployment

### To Update Backend:

1. **Push changes to GitHub**
2. **Render automatically redeploys** (or manually trigger in dashboard)
3. **Wait for deployment** to complete

### To Update Frontend:

1. **Push changes to GitHub**
2. **Render automatically rebuilds** frontend
3. **Wait for build** to complete

---

## Environment Variables Quick Reference

### Backend (Web Service):

```
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
WHATSAPP_PROVIDER=meta
WHATSAPP_API_TOKEN=your-token
WHATSAPP_PHONE_NUMBER_ID=your-id
WHATSAPP_BUSINESS_ACCOUNT_ID=your-id
WHATSAPP_APP_SECRET=your-secret
WEBHOOK_VERIFY_TOKEN=your-token
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (Static Site):

```
VITE_API_URL=https://your-api.onrender.com
```

---

## Summary

✅ **Deployment Complete!**

- Backend: `https://your-api.onrender.com`
- Frontend: `https://your-frontend.onrender.com`
- Webhook: `https://your-api.onrender.com/api/webhook`
- Database: MongoDB Atlas (cloud)

Your application is now live and accessible from anywhere!

---

## Next Steps

1. ✅ Test all features
2. ✅ Monitor logs for any issues
3. ✅ Set up custom domain (optional)
4. ✅ Configure backups (optional)
5. ✅ Set up monitoring (optional)

---

## Need Help?

- **Render Docs:** https://render.com/docs
- **Render Support:** https://render.com/support
- **Check logs:** Render Dashboard → Your Service → Logs
- **Check status:** Render Dashboard → Your Service → Events
