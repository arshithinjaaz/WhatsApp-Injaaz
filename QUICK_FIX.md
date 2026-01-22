# Quick Fix: MongoDB Connection Error

## The Problem
You're seeing: `MongooseServerSelectionError: connect ECONNREFUSED`

This means MongoDB isn't running or isn't accessible.

## Fastest Solution: Use MongoDB Atlas (5 minutes)

1. **Go to**: https://www.mongodb.com/cloud/atlas/register
2. **Sign up** (free account)
3. **Create a free cluster** (M0 - Free tier)
4. **Create database user**:
   - Database Access → Add New Database User
   - Username: `admin`
   - Password: (create one, save it!)
5. **Whitelist IP**: Network Access → Add IP Address → Allow Access from Anywhere
6. **Get connection string**:
   - Clusters → Connect → Connect your application
   - Copy the connection string
7. **Update `.env` file**:
   ```env
   MONGODB_URI=mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
   ```
   Replace `YOUR_PASSWORD` with your actual password (URL-encode special characters)

8. **Restart server**:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

✅ Done! You should see: `✅ MongoDB connected successfully`

---

## Alternative: Install MongoDB Locally

### Windows:
1. Download: https://www.mongodb.com/try/download/community
2. Install MongoDB Community Server
3. MongoDB will run as a Windows service automatically
4. Restart your server

### macOS:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux:
```bash
sudo apt-get install mongodb
sudo systemctl start mongod
```

---

## Verify It's Working

After setup, you should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 3000
📱 WhatsApp Injaaz API ready
```

If you still see the error, check:
- `.env` file exists in root directory
- `MONGODB_URI` is correct
- For Atlas: Password is URL-encoded
- For local: MongoDB service is running

---

**Need more help?** See `MONGODB_SETUP.md` for detailed instructions.
