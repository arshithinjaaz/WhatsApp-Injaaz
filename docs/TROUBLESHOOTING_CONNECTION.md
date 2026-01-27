# Troubleshooting WhatsApp API Connection Issues

## Understanding the "Not Connected" Status

When you see **"Not Connected"** with 400 errors, it means:
- ✅ Your application is working correctly
- ✅ The endpoints are responding
- ❌ The WhatsApp API credentials are invalid or the connection is failing

The 400 status code is **expected** - it's the API's way of saying "connection test failed" with error details.

---

## Common Causes & Solutions

### 1. Invalid or Expired API Token

**Symptoms:**
- Error Code: `190`
- Message: "Invalid OAuth" or "Invalid access token"

**Solution:**
1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Navigate to your App → Settings → Basic
3. Generate a new **System User Token** or refresh your existing token
4. Update `WHATSAPP_API_TOKEN` in your `.env` file
5. Restart your server

**How to get a new token:**
- Go to Business Settings → System Users
- Create/select a System User
- Generate Token with permissions:
  - `whatsapp_business_messaging`
  - `whatsapp_business_management`

---

### 2. Invalid Phone Number ID

**Symptoms:**
- Error Code: `100`
- Message: "Invalid phone number" or "phone_number_id"

**Solution:**
1. Go to [Meta Business Suite](https://business.facebook.com/)
2. Navigate to WhatsApp → Phone Numbers
3. Copy the correct **Phone Number ID** (not the phone number itself)
4. Update `WHATSAPP_PHONE_NUMBER_ID` in your `.env` file
5. Restart your server

**Note:** Phone Number ID is a numeric ID, not the actual phone number.

---

### 3. Invalid Business Account ID

**Symptoms:**
- Error Code: `100`
- Message: "Invalid business_account" or "Business Account"

**Solution:**
1. Go to [Meta Business Settings](https://business.facebook.com/settings)
2. Navigate to Business Info
3. Copy the **Business Account ID** (WABA ID)
4. Update `WHATSAPP_BUSINESS_ACCOUNT_ID` in your `.env` file
5. Restart your server

---

### 4. Insufficient Permissions

**Symptoms:**
- Error Code: `803`
- Message: "Permission denied" or "Insufficient permissions"

**Solution:**
1. Check your API token has these permissions:
   - `whatsapp_business_messaging`
   - `whatsapp_business_management`
2. Regenerate token with correct permissions
3. Update `WHATSAPP_API_TOKEN` in `.env`
4. Restart server

---

### 5. Rate Limiting

**Symptoms:**
- Error Code: `10` or `4`
- Message: "Rate limit exceeded"

**Solution:**
- Wait 5-10 minutes
- Reduce API call frequency
- Check your app's rate limits in Meta dashboard

---

### 6. Test Mode Enabled

**Symptoms:**
- Status shows "Test Mode"
- No real API calls are made

**Solution:**
1. Check your `.env` file
2. Set `TEST_MODE=false` (or remove the line)
3. Restart server

---

## Quick Diagnostic Steps

### Step 1: Check Server Logs

Look at your server console for detailed error messages:

```bash
# Check for WhatsApp service errors
# Look for lines like:
# ❌ Meta API error: ...
# Error Code: 190
# Invalid access token
```

### Step 2: Test Connection via API

```bash
# Test the connection endpoint directly
curl http://localhost:3000/api/health/whatsapp/test \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Step 3: Verify Credentials

Check your `.env` file has all required variables:

```env
WHATSAPP_API_TOKEN=your_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_id_here
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_id_here
WHATSAPP_APP_SECRET=your_app_secret_here
TEST_MODE=false
```

### Step 4: Check Meta Dashboard

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Select your App
3. Check:
   - App Status: Should be "Live" or "In Development"
   - WhatsApp Product: Should be added
   - Permissions: Should include WhatsApp permissions

---

## How to See Detailed Error Messages

### In Browser Console

1. Open Developer Tools (F12)
2. Go to **Console** tab
3. Look for error messages from `/api/health/whatsapp/test`
4. The error will show:
   - Error Code
   - Error Message
   - Hint
   - Troubleshooting steps

### In Server Logs

Check your terminal/console where the server is running. Look for:
- `❌ Meta API error:`
- `Error Code:`
- `Invalid access token`
- `Invalid phone number`

### In UI

Click the **"Not Connected"** button in the header. It will:
- Show the error message
- Display a hint
- Show error code (if available)

---

## Verification Checklist

- [ ] `WHATSAPP_API_TOKEN` is set and not expired
- [ ] `WHATSAPP_PHONE_NUMBER_ID` matches Meta dashboard
- [ ] `WHATSAPP_BUSINESS_ACCOUNT_ID` matches Meta dashboard
- [ ] `WHATSAPP_APP_SECRET` is correct
- [ ] `TEST_MODE=false` (or not set)
- [ ] Server restarted after changing `.env`
- [ ] API token has correct permissions
- [ ] Phone number is verified in Meta
- [ ] Business account is verified

---

## Still Not Working?

1. **Check Meta Dashboard:**
   - Is your app approved?
   - Is WhatsApp product added?
   - Are permissions granted?

2. **Verify Token:**
   - Token should be a "System User Token" (permanent)
   - Not a "User Token" (temporary, expires in 24h)

3. **Check Network:**
   - Can your server reach `graph.facebook.com`?
   - No firewall blocking API calls?

4. **Review Server Logs:**
   - Look for detailed error messages
   - Check for network errors
   - Verify credentials are loaded

---

## Getting Help

If you've tried everything:
1. Check server logs for the exact error
2. Note the error code and message
3. Check Meta's [WhatsApp API Documentation](https://developers.facebook.com/docs/whatsapp)
4. Review [Meta's Error Codes](https://developers.facebook.com/docs/graph-api/using-graph-api/error-handling)

---

## Quick Fix Commands

```bash
# Restart server (after changing .env)
npm run dev:all

# Check if credentials are loaded
node -e "require('dotenv').config(); console.log('Token:', process.env.WHATSAPP_API_TOKEN ? 'Set' : 'Missing'); console.log('Phone ID:', process.env.WHATSAPP_PHONE_NUMBER_ID ? 'Set' : 'Missing');"

# Test connection via curl (replace YOUR_TOKEN with actual JWT)
curl http://localhost:3000/api/health/whatsapp/test \
  -H "Authorization: Bearer YOUR_TOKEN"
```
