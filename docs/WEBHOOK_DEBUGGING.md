# Webhook Status Update Debugging Guide

## Problem: Messages Stay on Single Tick

If your messages show a single tick (sent) but never update to double ticks (delivered), this guide will help you debug.

---

## Step 1: Check Webhook Configuration

### In Meta Dashboard:
1. Go to **Meta for Developers** → Your App → **WhatsApp** → **Configuration**
2. Verify **Webhook URL**: Should be `https://your-domain.com/api/webhook`
3. Verify **Webhook Verify Token**: Must match your `.env` `WEBHOOK_VERIFY_TOKEN`
4. Check **Webhook Fields**: Must include:
   - ✅ `messages` (for incoming messages)
   - ✅ `message_status` (for status updates) ← **CRITICAL**

**If `message_status` is NOT subscribed, status updates won't work!**

---

## Step 2: Check Server Logs

When you send a message, watch your server logs for:

### When Sending Message:
```
📤 Sending to Meta API: ...
✅ Meta API response: { messages: [{ id: "wamid.xxx" }] }
```

**Note the `id` - this is the `whatsappMessageId` saved to database.**

### When Webhook Receives Status Update:
```
📥 Webhook event received
   Has statuses: true
   Status count: 1
📬 Found 1 status update(s) in webhook
   Processing status: { id: "wamid.xxx", status: "delivered", ... }
🔍 Looking for message with whatsappMessageId: wamid.xxx
✅ Message wamid.xxx status updated: sent → delivered
```

### If Message Not Found:
```
⚠️ Message not found with whatsappMessageId: wamid.xxx
   Searching for similar message IDs...
```

---

## Step 3: Verify Message ID Matching

The webhook status update contains a `messageId` that must **exactly match** the `whatsappMessageId` saved when sending.

**Check Database:**
```javascript
// In MongoDB or via API
db.messages.find({ phoneNumber: "1234567890" }).sort({ createdAt: -1 }).limit(1)
// Look at: whatsappMessageId field
```

**Check Webhook Logs:**
- Look for the `id` in status update: `status.id`
- Compare with `whatsappMessageId` in database
- They must match exactly!

---

## Step 4: Common Issues

### Issue 1: Webhook Not Receiving Status Updates

**Symptoms:**
- No logs showing "📬 Found X status update(s)"
- Webhook only receives incoming messages

**Solutions:**
1. ✅ Subscribe to `message_status` in Meta dashboard
2. ✅ Verify webhook URL is accessible (not localhost)
3. ✅ Check webhook signature verification isn't blocking requests

### Issue 2: Message ID Mismatch

**Symptoms:**
- Logs show "⚠️ Message not found with whatsappMessageId"
- Status update has different ID than saved message

**Solutions:**
1. Check if message was saved with `whatsappMessageId`
2. Verify the ID format matches (should be like `wamid.xxx`)
3. Check if multiple messages exist - might be updating wrong one

### Issue 3: Webhook Not Configured

**Symptoms:**
- No webhook logs at all
- Messages send but no status updates

**Solutions:**
1. Verify webhook URL in Meta dashboard
2. Test webhook with GET request (verification)
3. Check server is accessible from internet (not behind firewall)

---

## Step 5: Manual Testing

### Test 1: Send Message and Watch Logs
```bash
# Send a message via your app
# Watch server logs for:
# 1. Message sent with ID
# 2. Webhook receives status update
# 3. Message found and updated
```

### Test 2: Check Recent Messages
```bash
# Query your API or database
GET /api/messages?limit=5
# Check whatsappMessageId and status fields
```

### Test 3: Webhook Status Endpoint
```bash
GET /api/webhook/status
# Should show webhook configuration
```

---

## Step 6: Enable Detailed Logging

The code now includes detailed logging. If you still don't see status updates:

1. **Check Meta Dashboard Webhook Logs:**
   - Go to Meta Dashboard → Webhooks
   - View recent deliveries
   - Check if status updates are being sent

2. **Check Your Server Logs:**
   - Look for "📬 Found X status update(s)"
   - Look for "⚠️ Message not found"
   - Check for any errors

3. **Verify Database:**
   - Messages should have `whatsappMessageId`
   - Status should update from `sent` → `delivered` → `read`

---

## Expected Flow

```
1. Send Message
   ↓
2. Meta API returns: { messages: [{ id: "wamid.ABC123" }] }
   ↓
3. Save to DB: { whatsappMessageId: "wamid.ABC123", status: "sent" }
   ↓
4. Meta sends webhook: { statuses: [{ id: "wamid.ABC123", status: "delivered" }] }
   ↓
5. Find message by whatsappMessageId: "wamid.ABC123"
   ↓
6. Update status: "sent" → "delivered"
   ↓
7. Frontend refreshes and shows double ticks ✓✓
```

---

## Quick Fix Checklist

- [ ] Webhook URL configured in Meta dashboard
- [ ] `message_status` subscribed in webhook fields
- [ ] Webhook verify token matches `.env`
- [ ] Server is accessible from internet
- [ ] Messages are saved with `whatsappMessageId`
- [ ] Server logs show webhook receiving status updates
- [ ] Message IDs match between send and status update

---

## Still Not Working?

1. **Check Meta Dashboard:**
   - Go to Webhooks → Recent Deliveries
   - See if status updates are being sent
   - Check for any errors

2. **Test Webhook Manually:**
   ```bash
   # Use ngrok or similar to expose local server
   # Update webhook URL in Meta dashboard
   # Send test message and watch logs
   ```

3. **Contact Support:**
   - Share server logs
   - Share webhook payload (if received)
   - Share message IDs from database
