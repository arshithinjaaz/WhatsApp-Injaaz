# Production Setup Guide

**Complete guide to wipe test data and configure production WhatsApp credentials.**

---

## Step 1: Wipe All Test Data

Remove all default/test data from the database:

```bash
npm run wipe-all
```

This will delete:
- ✅ All contacts
- ✅ All tags  
- ✅ All broadcasts
- ✅ All messages
- ✅ All tickets
- ✅ All templates
- ✅ All users

**Your database will be completely empty and ready for production use.**

---

## Step 2: Configure Production Credentials

Configure your `.env` file with your Meta WhatsApp credentials:

```bash
npm run configure-production
```

This script will:
- ✅ Set `WHATSAPP_API_TOKEN` to your production token
- ✅ Set `WHATSAPP_PHONE_NUMBER_ID` to `1013266191865818`
- ✅ Set `WHATSAPP_BUSINESS_ACCOUNT_ID` to `1381529380652254`
- ✅ Set `WHATSAPP_APP_SECRET` to your app secret
- ✅ Set `TEST_MODE=false` (production mode)
- ✅ Generate a secure `WEBHOOK_VERIFY_TOKEN`
- ✅ Preserve your existing `MONGODB_URI` and `JWT_SECRET`

---

## Step 3: Verify Configuration

Check that your `.env` file has the correct values:

```bash
# On Windows PowerShell:
Get-Content .env | Select-String "WHATSAPP"

# On Linux/Mac:
grep WHATSAPP .env
```

You should see:
```
TEST_MODE=false
WHATSAPP_PROVIDER=meta
WHATSAPP_API_TOKEN=EAFs6dvhjZA30BQvpKbQFwSWeXCKDe3mW9ZAO4v6fd9SeEIJZAyk4zZAZCb4LBixwJXrVgbszDl7OoZBcZBOuHZBZBtLLn6pk1OjtgoMMJ4Hmogs3k7AQouzl6YWmZC5ql7SloQLmnAGzKEByWAcNe2ymWh2H4Qy0ZAPrZB2NpAK6NdM1z2z6p11S45jZBWcucF9pR15REA8EvAcBlWCHKEsGElZB0fhM1wJLwojBNNKFiHqwZBTglHMAj1bVp09TKYQpieUrxB7huoWt6qiYZCY39wZCZAHZCCBWFCz
WHATSAPP_PHONE_NUMBER_ID=1013266191865818
WHATSAPP_BUSINESS_ACCOUNT_ID=1381529380652254
WHATSAPP_APP_SECRET=b3faa4a509039a3fc37d92339ac13db6
```

---

## Step 4: Restart Your Server

**Important:** Restart your server(s) to load the new configuration:

**Option A: Start Everything Together (Recommended)**
```bash
npm run dev:all
```

**Option B: Start Separately**
1. Stop the current server(s) (Ctrl+C in terminal)
2. Start backend:
   ```bash
   npm run dev
   ```
3. Start frontend (in another terminal):
   ```bash
   cd frontend
   npm run dev
   ```

You should see:
```
✅ WhatsApp Service: PRODUCTION MODE enabled
   Provider: meta
   Phone Number ID: ✓ Configured
   Business Account ID: ✓ Configured
   API Token: ✓ Configured
   App Secret: ✓ Configured
   Webhook Token: ✓ Configured
✅ WhatsApp API fully configured and ready!
```

---

## Step 5: Create Your First Admin User

Since we wiped all data, you need to create an admin account. You have three options:

### Option A: Create Admin Account (Recommended) ⭐

**Easiest way to create an admin:**

```bash
npm run create-admin
```

This creates:
- **Username:** `admin`
- **Email:** `admin@injaaz.com`
- **Password:** `admin123`
- **Role:** `admin`

**Custom credentials:**

```bash
npm run create-admin -- --username myadmin --email admin@mycompany.com --password mySecurePassword123
```

### Option B: Register via Dashboard (First User = Admin)

1. Go to: `http://localhost:3001/register`
2. Fill in the registration form
3. Click "Create Account"
4. **The first user automatically becomes admin!**
5. Login with your new credentials

### Option C: Register via API

```bash
# Using cURL
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "your-username",
    "email": "your-email@example.com",
    "password": "your-secure-password"
  }'
```

**Note:** The first user registered becomes admin automatically.

### Option D: Use Seed Script (Creates Test User + Sample Data)

```bash
npm run seed
```

This creates:
- User: `admin@test.com` / `admin123` (admin role)
- Sample contacts, tags, templates, etc.

**See [docs/USER_REGISTRATION.md](./docs/USER_REGISTRATION.md) for detailed guide.**

---

## Step 6: Hard Refresh Browser

After wiping data, hard refresh your browser to clear React Query cache:

- **Windows/Linux:** `Ctrl+Shift+R` or `Ctrl+F5`
- **Mac:** `Cmd+Shift+R`

---

## Quick Commands Reference

| Command | Description |
|---------|-------------|
| `npm run wipe-all` | Delete ALL data (users, contacts, etc.) |
| `npm run cleanup` | Delete test data (keeps admin user) |
| `npm run configure-production` | Configure .env with production credentials |
| `npm run check-db` | Check what's in your database |
| `npm run seed` | Create test user + sample data |

---

## Troubleshooting

**Still seeing old data in browser?**
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Close and reopen browser tab
- Clear browser cache

**Server still in test mode?**
- Make sure `TEST_MODE=false` in `.env`
- Restart the server after changing `.env`
- Check server logs for "PRODUCTION MODE enabled"

**Can't connect to WhatsApp API?**
- Verify all credentials in `.env` are correct
- Check that your token hasn't expired
- Ensure `TEST_MODE=false`
- Check server logs for API errors

---

## Next Steps

1. ✅ Database wiped clean
2. ✅ Production credentials configured
3. ✅ Server restarted
4. ✅ User created
5. 🚀 **Start adding your real contacts and templates!**

---

**Need help?** See [docs/START_APPLICATION.md](./docs/START_APPLICATION.md) for detailed setup guide.
