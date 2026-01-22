# MongoDB Local Setup for Windows

## Quick Installation Guide

### Method 1: MongoDB Community Server (Recommended)

#### Step 1: Download MongoDB

1. Go to: https://www.mongodb.com/try/download/community
2. Select:
   - **Version**: Latest (7.0 or newer)
   - **Platform**: Windows
   - **Package**: MSI
3. Click **Download**

#### Step 2: Install MongoDB

1. Run the downloaded `.msi` file
2. Choose **Complete** installation
3. **Important**: Check "Install MongoDB as a Service"
   - Service Name: MongoDB
   - Run service as: Network Service user
4. **Optional**: Check "Install MongoDB Compass" (GUI tool)
5. Click **Install**
6. Wait for installation to complete

#### Step 3: Verify Installation

Open a new PowerShell/Command Prompt and run:

```bash
mongod --version
```

You should see MongoDB version information.

#### Step 4: Start MongoDB Service

MongoDB should start automatically as a Windows service. To verify:

1. Open **Services** (Win + R, type `services.msc`)
2. Find **MongoDB** service
3. Check if it's **Running**
4. If not running, right-click → **Start**

Or use PowerShell (as Administrator):

```powershell
# Check service status
Get-Service MongoDB

# Start service (if not running)
Start-Service MongoDB
```

#### Step 5: Test MongoDB Connection

Open a new terminal and run:

```bash
mongosh
```

You should see MongoDB shell prompt:
```
Current Mongosh Log ID: ...
Connecting to: mongodb://127.0.0.1:27017/?directConnection=true&serverSelectionTimeoutMS=2000
Using MongoDB: 7.0.x
Using Mongosh: x.x.x
```

Type `exit` to leave the shell.

---

### Method 2: Using Chocolatey (Alternative)

If you have Chocolatey package manager:

```powershell
# Run PowerShell as Administrator
choco install mongodb
```

---

### Method 3: Using Docker (If you have Docker)

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## Configure Your Application

Once MongoDB is installed and running:

### 1. Update `.env` file

Make sure your `.env` file has:

```env
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
```

### 2. Test Connection

Start your backend server:

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 3000
```

---

## MongoDB Data Directory

By default, MongoDB stores data in:
```
C:\Program Files\MongoDB\Server\7.0\data\db
```

Or:
```
C:\data\db
```

Make sure this directory exists and MongoDB has write permissions.

---

## Common Issues & Solutions

### Issue: MongoDB service won't start

**Solution:**
1. Check if port 27017 is in use:
   ```powershell
   netstat -ano | findstr :27017
   ```
2. If another process is using it, stop that process
3. Restart MongoDB service

### Issue: "Access Denied" errors

**Solution:**
1. Run PowerShell/Command Prompt as Administrator
2. Check MongoDB service permissions
3. Ensure data directory has proper permissions

### Issue: Can't connect from application

**Solution:**
1. Verify MongoDB service is running
2. Check firewall settings (allow port 27017)
3. Verify connection string in `.env`
4. Try connecting with `mongosh` first

### Issue: Data directory doesn't exist

**Solution:**
1. Create directory: `C:\data\db`
2. Or specify custom path in MongoDB config
3. Ensure MongoDB user has write permissions

---

## MongoDB Compass (GUI Tool)

MongoDB Compass is a visual tool to manage your database:

1. Download: https://www.mongodb.com/try/download/compass
2. Install and open
3. Connect to: `mongodb://localhost:27017`
4. Browse databases, collections, and documents

---

## Useful MongoDB Commands

### Start MongoDB (if not running as service)
```bash
mongod --dbpath "C:\data\db"
```

### Connect to MongoDB Shell
```bash
mongosh
```

### Show databases
```javascript
show dbs
```

### Use database
```javascript
use whatsapp-injaaz
```

### Show collections
```javascript
show collections
```

### View documents
```javascript
db.users.find()
```

---

## Next Steps

Once MongoDB is installed and running:

1. ✅ Verify MongoDB is running
2. ✅ Update `.env` file with connection string
3. ✅ Run `npm run seed` to populate test data
4. ✅ Start your application
5. ✅ Test the dashboard!

---

## Need Help?

- MongoDB Documentation: https://docs.mongodb.com/manual/installation/
- MongoDB Community: https://community.mongodb.com/
- Check Windows Event Viewer for MongoDB service errors
