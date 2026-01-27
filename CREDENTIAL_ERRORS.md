# WhatsApp Credential Error Guide

**How to fix credential errors when connecting to Meta WhatsApp API.**

---

## Common Credential Errors

### ❌ Invalid Access Token (Error Code: 190)

**Error Message:** "Invalid OAuth access token" or "Invalid access token"

**What it means:**
- Your `WHATSAPP_API_TOKEN` is incorrect, expired, or invalid

**How to fix:**
1. Go to Meta Business Settings: https://business.facebook.com/settings/system-users
2. Find your System User → Generate New Token
3. Make sure token has these permissions:
   - `whatsapp_business_messaging`
   - `whatsapp_business_management`
   - `business_management`
4. Copy the new token
5. Update `.env` file:
   ```env
   WHATSAPP_API_TOKEN=your_new_token_here
   ```
6. Restart server: `npm run dev:all`

---

### ❌ Invalid Phone Number ID (Error Code: 100)

**Error Message:** "Invalid phone number ID" or "phone_number_id"

**What it means:**
- Your `WHATSAPP_PHONE_NUMBER_ID` doesn't match your Meta account

**How to fix:**
1. Go to Meta Developer Dashboard: https://developers.facebook.com/apps/
2. Select your app → WhatsApp → API Setup
3. Find "Phone number ID" (looks like: `1013266191865818`)
4. Copy the exact number
5. Update `.env` file:
   ```env
   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
   ```
6. Restart server

---

### ❌ Invalid Business Account ID (Error Code: 100)

**Error Message:** "Invalid business account" or "Business Account ID"

**What it means:**
- Your `WHATSAPP_BUSINESS_ACCOUNT_ID` is incorrect

**How to fix:**
1. Go to Meta Developer Dashboard: https://developers.facebook.com/apps/
2. Select your app → WhatsApp → API Setup
3. Find "WhatsApp Business Account ID" (looks like: `1381529380652254`)
4. Copy the exact number
5. Update `.env` file:
   ```env
   WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id_here
   ```
6. Restart server

---

### ❌ Insufficient Permissions (Error Code: 803)

**Error Message:** "Permission denied" or "Insufficient permissions"

**What it means:**
- Your access token doesn't have required permissions

**How to fix:**
1. Go to: https://business.facebook.com/settings/system-users
2. Find your System User → Edit → Generate New Token
3. Select these permissions:
   - ✅ `whatsapp_business_messaging`
   - ✅ `whatsapp_business_management`
   - ✅ `business_management`
4. Generate token
5. Update `.env` with new token
6. Restart server

---

### ⚠️ Rate Limit Exceeded (Error Code: 10)

**Error Message:** "Rate limit exceeded"

**What it means:**
- Too many API requests in a short time

**How to fix:**
1. Wait 5-10 minutes
2. Try again
3. Reduce frequency of API calls

---

## Quick Checklist

When you see credential errors, check:

- [ ] `WHATSAPP_API_TOKEN` is set in `.env`
- [ ] Token is not expired (temporary tokens expire in 24 hours)
- [ ] `WHATSAPP_PHONE_NUMBER_ID` matches Meta dashboard
- [ ] `WHATSAPP_BUSINESS_ACCOUNT_ID` matches Meta dashboard
- [ ] `TEST_MODE=false` in `.env` (for production)
- [ ] Server restarted after changing `.env`

---

## Test Your Credentials

**Via Dashboard:**
- Look at top-right corner for connection status
- Click it to test connection
- Error messages will show specific credential issues

**Via API:**
```bash
curl http://localhost:3000/api/health/whatsapp/test
```

**Response shows:**
- ✅ Connection status
- ❌ Specific error message
- 💡 Helpful hints
- 📋 Troubleshooting steps

---

## Update Credentials

**Quick update:**
```bash
npm run configure-production
```

This updates your `.env` with production credentials.

**Manual update:**
1. Edit `.env` file
2. Update the credential values
3. Restart server: `npm run dev:all`

---

## Still Having Issues?

1. **Check server logs** when starting:
   ```
   ✅ WhatsApp Service: PRODUCTION MODE enabled
   ✅ WhatsApp API fully configured and ready!
   ```

2. **Verify credentials in Meta Dashboard:**
   - https://developers.facebook.com/apps/
   - Select your app → WhatsApp → API Setup

3. **Test with Meta's Graph API Explorer:**
   - https://developers.facebook.com/tools/explorer/
   - Use your token to test API calls directly

4. **Check error details:**
   ```bash
   curl http://localhost:3000/api/health/whatsapp/test
   ```
   Look for `hint` and `troubleshooting` fields in response.
