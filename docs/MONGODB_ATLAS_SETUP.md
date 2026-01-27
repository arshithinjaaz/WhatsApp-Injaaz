# MongoDB Atlas Setup Guide

## Step 1: Create MongoDB Atlas Account

1. **Go to:** https://www.mongodb.com/cloud/atlas/register
2. **Sign up** with your email (or use Google/GitHub)
3. **Verify your email** if required

---

## Step 2: Create Free Cluster

1. **After login**, you'll see "Create a deployment"
2. **Choose:** "M0 FREE" (Free tier)
3. **Cloud Provider & Region:**
   - Choose: **AWS** (or Azure/GCP)
   - Select region closest to you (e.g., `Singapore` or `Mumbai` for Asia)
4. **Cluster Name:** (optional, defaults to "Cluster0")
5. **Click:** "Create Deployment"
6. **Wait 3-5 minutes** for cluster to be created

---

## Step 3: Create Database User

1. **You'll see a popup** - "Create Database User"
   - **Username:** Create one (e.g., `whatsapp-injaaz-admin`)
   - **Password:** Click "Autogenerate Secure Password" OR create your own
   - **⚠️ IMPORTANT:** Copy and save the password! You won't see it again.
   - **Database User Privileges:** Select "Atlas admin" (or "Read and write to any database")
2. **Click:** "Create Database User"

**Save these credentials:**
- Username: `_________________`
- Password: `_________________`

---

## Step 4: Configure Network Access

1. **You'll see another popup** - "Where would you like to connect from?"
2. **Choose:** "My Local Environment" (for now)
   - This adds your current IP address
3. **For Render deployment later:**
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (adds `0.0.0.0/0`)
   - Click "Confirm"
   - ⚠️ **Security Note:** For production, consider restricting to Render's IP ranges

---

## Step 5: Get Connection String

1. **Click:** "Connect" button on your cluster
2. **Choose:** "Connect your application"
3. **Driver:** Select "Node.js" (version 5.5 or later)
4. **Copy the connection string:**
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

5. **Replace placeholders:**
   - Replace `<username>` with your database username
   - Replace `<password>` with your database password
   - Add database name: Change `?retryWrites...` to `/whatsapp-injaaz?retryWrites...`

**Final connection string should look like:**
```
mongodb+srv://whatsapp-injaaz-admin:YourPassword123@cluster0.abc123.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
```

---

## Step 6: Update Your .env File

Update `MONGODB_URI` in your `.env` file:

```env
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
```

---

## Step 7: Test Connection

1. **Start your server:**
   ```bash
   npm start
   ```

2. **Check logs** - you should see:
   ```
   ✅ MongoDB connected successfully
   ```

3. **If connection fails:**
   - Check username/password are correct
   - Check network access includes your IP
   - Check connection string format

---

## Step 8: For Render Deployment

When deploying to Render, add this environment variable:

**In Render Dashboard → Environment Variables:**
```
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
```

**Make sure Network Access includes:**
- Your local IP (for development)
- `0.0.0.0/0` (Allow from anywhere - for Render)

---

## Troubleshooting

### "Authentication failed"
- Check username and password are correct
- Make sure password doesn't have special characters that need URL encoding
- Try regenerating password in Atlas

### "IP not whitelisted"
- Go to Network Access in Atlas
- Add your current IP address
- Or add `0.0.0.0/0` to allow from anywhere

### "Connection timeout"
- Check cluster is running (not paused)
- Check network access settings
- Try different region if far away

### "Database name not found"
- Atlas creates databases automatically when you first write to them
- Just use the connection string - database will be created on first use

---

## Security Best Practices

1. **Use strong password** for database user
2. **Don't commit** `.env` file to Git (already in `.gitignore`)
3. **Restrict IP access** in production (not `0.0.0.0/0`)
4. **Use different users** for different environments if possible
5. **Rotate passwords** periodically

---

## Free Tier Limits

- **512 MB storage** (enough for thousands of contacts/messages)
- **Shared CPU/RAM** (good for development/small production)
- **No credit card required**
- **Perfect for getting started**

---

## Next Steps

After Atlas is set up:

1. ✅ Update `.env` file with Atlas connection string
2. ✅ Test local connection
3. ✅ Use same connection string in Render
4. ✅ Start using your app!
