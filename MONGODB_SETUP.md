# MongoDB Setup Guide

## Quick Fix for Connection Error

You're seeing this error because MongoDB isn't running. Here are your options:

## Option 1: Use MongoDB Atlas (Recommended - Easiest)

MongoDB Atlas is a free cloud database service. No installation needed!

### Steps:

1. **Sign up for free**: Go to https://www.mongodb.com/cloud/atlas/register

2. **Create a cluster**:
   - Choose "Free" tier (M0)
   - Select a cloud provider and region
   - Click "Create Cluster"

3. **Create database user**:
   - Go to "Database Access" → "Add New Database User"
   - Username: `whatsapp-injaaz`
   - Password: (create a strong password)
   - Click "Add User"

4. **Whitelist your IP**:
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP

5. **Get connection string**:
   - Go to "Clusters" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

6. **Update your .env file**:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
   ```
   Replace `username` and `password` with your database user credentials.

7. **Restart your server**:
   ```bash
   npm run dev
   ```

✅ Done! Your app should now connect to MongoDB Atlas.

---

## Option 2: Install MongoDB Locally

### Windows:

1. **Download MongoDB Community Server**:
   - Go to https://www.mongodb.com/try/download/community
   - Select Windows, MSI package
   - Download and run the installer

2. **Install MongoDB**:
   - Run the installer
   - Choose "Complete" installation
   - Install as a Windows Service (recommended)
   - Install MongoDB Compass (optional GUI tool)

3. **Start MongoDB**:
   - MongoDB should start automatically as a service
   - Or manually start: Open Services → Find "MongoDB" → Start

4. **Verify it's running**:
   ```bash
   # Open a new terminal
   mongosh
   # You should see MongoDB shell
   ```

5. **Restart your server**:
   ```bash
   npm run dev
   ```

### macOS:

1. **Install using Homebrew**:
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   ```

2. **Start MongoDB**:
   ```bash
   brew services start mongodb-community
   ```

3. **Verify**:
   ```bash
   mongosh
   ```

### Linux (Ubuntu/Debian):

1. **Install MongoDB**:
   ```bash
   wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org
   ```

2. **Start MongoDB**:
   ```bash
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

3. **Verify**:
   ```bash
   mongosh
   ```

---

## Option 3: Use Docker (Alternative)

If you have Docker installed:

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

This will start MongoDB in a Docker container.

---

## Verify Connection

After setting up MongoDB, restart your server:

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 3000
📱 WhatsApp Injaaz API ready
```

## Troubleshooting

### Still getting connection error?

1. **Check if MongoDB is running**:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl status mongod
   # or
   brew services list
   ```

2. **Check connection string**:
   - Make sure `.env` file exists in root directory
   - Verify `MONGODB_URI` is correct
   - For Atlas: Make sure password is URL-encoded (replace special chars with % codes)

3. **Check firewall**:
   - Make sure port 27017 is not blocked
   - For Atlas: Make sure your IP is whitelisted

4. **Test connection manually**:
   ```bash
   # For local MongoDB
   mongosh mongodb://localhost:27017/whatsapp-injaaz
   
   # For Atlas
   mongosh "your-connection-string"
   ```

## Recommended: MongoDB Atlas

For development, **MongoDB Atlas is recommended** because:
- ✅ No installation needed
- ✅ Free tier available
- ✅ Works on any machine
- ✅ Easy to share with team
- ✅ Automatic backups
- ✅ Web-based management interface

---

## Next Steps

Once MongoDB is connected:

1. Create your first user:
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","email":"admin@example.com","password":"admin123"}'
   ```

2. Start using the dashboard!
