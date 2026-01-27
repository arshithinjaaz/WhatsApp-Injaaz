# Migrate Local MongoDB Data to Atlas

This guide will help you transfer all your local MongoDB data to MongoDB Atlas cloud database.

---

## Prerequisites

1. ✅ MongoDB Atlas cluster created and accessible
2. ✅ Compass connected to Atlas (already done)
3. ✅ Local MongoDB running with data
4. ✅ Atlas connection string ready

---

## Step 1: Get Your Atlas Connection String

1. **In MongoDB Atlas:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Format: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

2. **Update the connection string:**
   - Replace `<username>` with your database username
   - Replace `<password>` with your database password
   - Add database name: Change `?retryWrites...` to `/whatsapp-injaaz?retryWrites...`
   
   **Final format:**
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
   ```

---

## Step 2: Update .env File (Temporarily)

**IMPORTANT:** We'll update `.env` to use Atlas, but keep local MongoDB running for migration.

1. **Open `.env` file**
2. **Update `MONGODB_URI`** to your Atlas connection string:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz?retryWrites=true&w=majority
   ```

**Note:** The migration script will connect to both local and Atlas, so this is fine.

---

## Step 3: Run Migration Script

1. **Make sure local MongoDB is running:**
   ```bash
   # Check if MongoDB service is running
   # Windows: Check Services
   # Or start MongoDB if needed
   ```

2. **Run the migration script:**
   ```bash
   node scripts/migrate-to-atlas.js
   ```

3. **What the script does:**
   - ✅ Connects to local MongoDB (source)
   - ✅ Connects to Atlas MongoDB (destination)
   - ✅ Migrates all collections:
     - `users`
     - `contacts`
     - `tags`
     - `templates`
     - `broadcasts`
     - `messages`
     - `tickets`
   - ✅ Shows migration summary

---

## Step 4: Verify Migration

### Option A: Using Compass

1. **Open MongoDB Compass**
2. **Connect to Atlas** (if not already connected)
3. **Browse collections:**
   - Check `users` collection
   - Check `contacts` collection
   - Check other collections
4. **Verify data matches local database**

### Option B: Using Your Application

1. **Restart your server:**
   ```bash
   npm start
   ```

2. **Check logs:**
   ```
   ✅ MongoDB connected successfully
   ```

3. **Login to your app:**
   - Use your existing credentials
   - Check if all data is visible
   - Verify contacts, messages, etc.

---

## Step 5: Test Everything Works

1. **Test login** with existing user
2. **Check contacts** - should see all migrated contacts
3. **Check messages** - should see all migrated messages
4. **Check templates** - should see all templates
5. **Verify everything** works as before

---

## Troubleshooting

### Error: "MONGODB_URI must be set to Atlas"

**Solution:**
- Make sure `.env` file has Atlas connection string
- Check connection string format is correct
- Verify username/password are correct

### Error: "Cannot connect to local MongoDB"

**Solution:**
- Make sure local MongoDB is running
- Check if MongoDB service is started
- Try: `mongosh mongodb://localhost:27017/whatsapp-injaaz`

### Error: "Cannot connect to Atlas"

**Solution:**
- Check network access in Atlas (should allow your IP)
- Verify connection string is correct
- Check username/password
- Try connecting via Compass first

### "Collection already has data"

**Solution:**
- The script skips collections that already have data
- If you want to replace:
  1. Delete data in Atlas via Compass
  2. Run migration script again

### "No documents found"

**Solution:**
- Check if local MongoDB has data
- Verify database name is `whatsapp-injaaz`
- Check collections exist in local MongoDB

---

## After Migration

### ✅ What's Done:

1. ✅ All data migrated to Atlas
2. ✅ `.env` updated to use Atlas
3. ✅ Application connected to Atlas
4. ✅ Data accessible from anywhere

### 📝 Next Steps:

1. **Keep using Atlas** for everything
2. **Local MongoDB** can be stopped (optional)
3. **Deploy to Render** using same Atlas connection string
4. **Use Compass** to manage Atlas data

---

## Important Notes

1. **Backup:** Your local data is still there (not deleted)
2. **Atlas is now primary:** All new data goes to Atlas
3. **Local MongoDB:** Can be stopped or kept for backup
4. **Same connection string:** Use for local dev and Render

---

## Summary

✅ **Migration Complete!**

- Local data → Atlas ✅
- Application → Atlas ✅
- Compass → Atlas ✅
- Ready for Render ✅

Your application is now fully connected to MongoDB Atlas and ready for deployment!
