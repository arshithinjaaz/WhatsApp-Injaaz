# 🧹 Wipe Test Data & Configure Production

**Quick steps to remove all default data and configure your production WhatsApp credentials.**

---

## ⚡ Quick Commands

```bash
# Step 1: Wipe all test data
npm run wipe-all

# Step 2: Configure production credentials  
npm run configure-production

# Step 3: Restart server (if running)
# Press Ctrl+C to stop, then:
npm run dev

# Step 4: Hard refresh browser
# Press Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
```

---

## 📋 What Gets Configured

Your `.env` file will be updated with:

- ✅ **Phone Number ID:** `1013266191865818`
- ✅ **Business Account ID:** `1381529380652254`
- ✅ **App Secret:** `b3faa4a509039a3fc37d92339ac13db6`
- ✅ **API Token:** Your production token
- ✅ **TEST_MODE:** `false` (production mode)
- ✅ **Webhook Token:** Auto-generated secure token

---

## ✅ Verification

After running the commands:

1. **Check database is empty:**
   ```bash
   npm run check-db
   ```
   Should show: `Database is empty!`

2. **Check .env file:**
   ```bash
   # Windows PowerShell:
   Get-Content .env | Select-String "TEST_MODE|WHATSAPP"
   
   # Should show:
   # TEST_MODE=false
   # WHATSAPP_PROVIDER=meta
   # WHATSAPP_PHONE_NUMBER_ID=1013266191865818
   # etc...
   ```

3. **Check server logs:**
   When you start `npm run dev`, you should see:
   ```
   ✅ WhatsApp Service: PRODUCTION MODE enabled
   ✅ WhatsApp API fully configured and ready!
   ```

---

## 🚨 Important Notes

- **Browser Cache:** After wiping data, hard refresh (`Ctrl+Shift+R`) to clear React Query cache
- **Server Restart:** Always restart server after changing `.env` file
- **Admin Account:** After wipe, create admin with `npm run create-admin`
- **First User:** The first user registered via dashboard/API automatically becomes admin

---

## 📚 Full Guide

See [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md) for complete detailed guide.
