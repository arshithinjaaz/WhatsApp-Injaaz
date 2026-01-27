# Meta WhatsApp API Connection Test

**How to verify your app is communicating with Meta WhatsApp API.**

---

## Quick Test

**Via Dashboard:**
1. Look at the top-right corner of any page
2. You'll see a connection status indicator:
   - ✅ **"Meta Connected"** (green) = Successfully connected
   - ⚠️ **"Test Mode"** (yellow) = Running in test mode
   - ❌ **"Not Connected"** (red) = Connection failed

3. **Click the status** to manually test the connection

---

## API Test Endpoint

**Test connection via API:**

```bash
curl http://localhost:3000/api/health/whatsapp/test
```

**Success Response:**
```json
{
  "success": true,
  "message": "Successfully connected to Meta WhatsApp API",
  "data": {
    "connected": true,
    "mode": "production",
    "phoneNumber": "+1234567890",
    "verifiedName": "Your Business Name"
  }
}
```

**Failure Response:**
```json
{
  "success": false,
  "message": "WhatsApp API connection failed",
  "data": {
    "connected": false,
    "mode": "production",
    "error": "Invalid access token",
    "errorCode": 190,
    "missing": []
  }
}
```

---

## Health Check Endpoint

**Get detailed health status:**

```bash
curl http://localhost:3000/api/health/detailed
```

This shows:
- ✅ MongoDB connection status
- ✅ Queue/Redis status
- ✅ **WhatsApp Meta API connection status**
- ✅ Memory usage

---

## What Gets Tested

The connection test:

1. ✅ Verifies credentials are present (Token, Phone ID, Business ID)
2. ✅ Makes a real API call to Meta's Graph API
3. ✅ Fetches your phone number information
4. ✅ Returns connection status and phone number details

---

## Troubleshooting

**"Not Connected" Status:**

1. **Check `.env` file:**
   ```bash
   # Make sure these are set:
   TEST_MODE=false
   WHATSAPP_API_TOKEN=your_token_here
   WHATSAPP_PHONE_NUMBER_ID=your_phone_id
   WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_id
   ```

2. **Check server logs:**
   When server starts, you should see:
   ```
   ✅ WhatsApp Service: PRODUCTION MODE enabled
   ✅ WhatsApp API fully configured and ready!
   ```

3. **Common errors:**
   - **"Invalid access token"** → Token expired or incorrect
   - **"Invalid phone number ID"** → Wrong Phone Number ID
   - **"Permission denied"** → Token doesn't have required permissions

4. **Restart server** after changing `.env`:
   ```bash
   # Stop server (Ctrl+C)
   npm run dev:all
   ```

---

## Automatic Status Updates

The connection status automatically:
- ✅ Checks every 60 seconds
- ✅ Updates when you click it
- ✅ Shows real-time connection state

---

## Logout Feature

**Logout is available in two places:**

1. **Top Bar** (top-right corner)
   - Click "Logout" button
   - Always visible

2. **Sidebar** (bottom)
   - Click "Logout" button
   - Shows user info + logout

Both logout buttons:
- ✅ Clear authentication token
- ✅ Redirect to login page
- ✅ Clear user session

---

## Next Steps

Once connected:

1. ✅ **Send a test message** from the dashboard
2. ✅ **Create templates** and submit to Meta
3. ✅ **Set up webhooks** for incoming messages
4. ✅ **Start sending broadcasts** to your contacts

---

## Quick Reference

| Endpoint | Purpose |
|----------|---------|
| `/api/health/whatsapp/test` | Test Meta API connection |
| `/api/health/detailed` | Full health check with WhatsApp status |
| `/api/health` | Basic health check |

**Dashboard:** Connection status shown in top-right corner (auto-updates every minute)
