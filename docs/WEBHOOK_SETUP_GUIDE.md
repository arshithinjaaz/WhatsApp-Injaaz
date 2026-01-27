# Webhook Setup Guide - Step by Step

## Prerequisites

Before configuring the webhook, you need:

1. **Public URL** for your webhook endpoint (not `localhost`)
   - **Development:** Use ngrok or similar tunneling service
   - **Production:** Use your actual domain

2. **Your webhook verify token** from `.env` file

---

## Step-by-Step Configuration

### Step 1: Get Your Public Webhook URL

#### Option A: Development (Using ngrok)

1. **Install ngrok** (if not installed):
   ```bash
   # Download from https://ngrok.com/download
   # Or via npm: npm install -g ngrok
   ```

2. **Start your server:**
   ```bash
   npm start
   # Server runs on http://localhost:3000
   ```

3. **Start ngrok tunnel:**
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL** (looks like `https://abc123.ngrok.io`)

#### Option B: Production

Use your actual domain:
```
https://yourdomain.com/api/webhook
```

---

### Step 2: Configure Webhook in Meta Dashboard

1. **Go to Meta Dashboard:**
   - Navigate to: **Meta for Developers** → Your App → **WhatsApp** → **Configuration**

2. **In the "Webhook" section:**

   **a) Callback URL:**
   ```
   https://your-ngrok-url.ngrok.io/api/webhook
   ```
   OR (for production):
   ```
   https://yourdomain.com/api/webhook
   ```
   
   **Important:** 
   - Must be `https://` (not `http://`)
   - Must include `/api/webhook` at the end
   - Must be accessible from internet (not localhost)

   **b) Verify token:**
   ```
   whatsapp-injaaz-webhook-secure-token-2025-xyz789
   ```
   
   This is from your `.env` file (`WEBHOOK_VERIFY_TOKEN`)

3. **Click "Verify and save"**
   - Meta will send a GET request to your webhook URL
   - Your server must respond correctly (this is handled automatically)
   - If successful, you'll see a green checkmark ✅

---

### Step 3: Subscribe to Webhook Fields (CRITICAL!)

After verifying the webhook, you **MUST** subscribe to webhook fields:

1. **Look for "Webhook fields" section** (usually below the webhook configuration)

2. **Subscribe to these fields:**
   - ✅ **`messages`** - For receiving incoming messages
   - ✅ **`message_status`** - **CRITICAL** - For receiving status updates (sent → delivered → read)

3. **Click "Subscribe"** or toggle the fields ON

**⚠️ IMPORTANT:** If `message_status` is NOT subscribed, you won't receive status updates and messages will stay on single tick!

---

### Step 4: Verify It's Working

1. **Check server logs** when Meta verifies:
   ```
   📥 Webhook verification request received
   ✅ Webhook verified successfully
   ```

2. **Send a test message** from your app

3. **Watch server logs** for:
   ```
   📥 Webhook event received
      Has messages: true
      Has statuses: true
   📬 Found 1 status update(s) in webhook
   ✅ Message status updated: sent → delivered
   ```

---

## Troubleshooting

### Issue: "Webhook verification failed"

**Possible causes:**
1. Server not running
2. URL not accessible (localhost won't work)
3. Verify token doesn't match
4. Server not responding to GET request

**Solutions:**
- ✅ Make sure server is running
- ✅ Use ngrok or public URL (not localhost)
- ✅ Check `WEBHOOK_VERIFY_TOKEN` in `.env` matches what you entered
- ✅ Check server logs for verification request

### Issue: "Webhook verified but no status updates"

**Cause:** `message_status` field not subscribed

**Solution:**
- Go to Webhook fields section
- Subscribe to `message_status`
- Save changes

### Issue: "Webhook URL not accessible"

**For Development:**
- Use ngrok: `ngrok http 3000`
- Copy HTTPS URL (not HTTP)
- Update webhook URL in Meta dashboard

**For Production:**
- Ensure domain has SSL certificate (HTTPS)
- Ensure firewall allows incoming connections
- Check DNS is pointing to your server

---

## Quick Reference

### Your Configuration Values:

**Webhook URL:**
```
https://your-public-url/api/webhook
```

**Verify Token:**
```
whatsapp-injaaz-webhook-secure-token-2025-xyz789
```

**Required Webhook Fields:**
- ✅ `messages`
- ✅ `message_status`

**Server Endpoint:**
- GET `/api/webhook` - Webhook verification
- POST `/api/webhook` - Webhook events (messages & status updates)

---

## Testing Your Webhook

### Test 1: Verification
```bash
# Meta will send GET request to:
GET https://your-url/api/webhook?hub.mode=subscribe&hub.verify_token=YOUR_TOKEN&hub.challenge=CHALLENGE

# Your server should respond with the challenge value
```

### Test 2: Status Updates
```bash
# After sending a message, check logs for:
📬 Status update: wamid.xxx -> delivered
```

### Test 3: Check Webhook Status
```bash
GET http://localhost:3000/api/webhook/status
```

---

## Next Steps

After webhook is configured:

1. ✅ Send a test message
2. ✅ Check server logs for status updates
3. ✅ Verify message status changes from `sent` → `delivered` → `read`
4. ✅ Check frontend - messages should show double ticks when delivered

---

## Need Help?

If webhook still doesn't work:

1. Check `docs/WEBHOOK_DEBUGGING.md` for detailed debugging
2. Check server logs for errors
3. Verify webhook fields are subscribed in Meta dashboard
4. Test webhook endpoint: `GET /api/webhook/status`
