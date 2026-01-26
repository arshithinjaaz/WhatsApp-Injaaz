# 🔌 WhatsApp API Integration Guide

This guide shows you exactly how to integrate Meta WhatsApp API credentials with your WhatsApp Injaaz application.

---

## 📋 Step-by-Step Integration

### Step 1: Get Your Credentials from Meta

From the Meta dashboard page you're on:

1. **Click "Start using the API"** button
2. **Send test message** to your WhatsApp number
3. **Copy these values:**
   - `Phone Number ID` (e.g., `123456789012345`)
   - `WhatsApp Business Account ID` (e.g., `987654321098765`)
   - `Temporary Access Token` (valid 24 hours - you'll replace this)

4. **Get App Secret:**
   - Go to: **App Dashboard** → **Settings** → **Basic**
   - Click **"Show"** next to App Secret
   - Copy it

5. **Create Permanent Token** (Important!):
   - Go to: https://business.facebook.com/settings/system-users
   - Create System User → Assign Assets → Generate Token
   - See `HOW_TO_TEST.md` Step 4 for details

---

### Step 2: Update Your `.env` File

Create or update `.env` in your project root:

```env
# ==========================================
# Server Configuration
# ==========================================
PORT=3000
NODE_ENV=development

# ==========================================
# Database - MongoDB
# ==========================================
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/whatsapp-injaaz

# ==========================================
# JWT Authentication
# ==========================================
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# ==========================================
# WhatsApp Cloud API (Meta) - ADD YOUR CREDENTIALS HERE
# ==========================================

# Disable test mode to use real API
TEST_MODE=false

# Provider: 'meta' or 'twilio'
WHATSAPP_PROVIDER=meta

# Your Meta WhatsApp credentials (from Step 1)
WHATSAPP_API_TOKEN=your_permanent_system_user_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id_here
WHATSAPP_APP_SECRET=your_app_secret_here

# Webhook Configuration
# Generate a random string (see below)
WEBHOOK_VERIFY_TOKEN=your_random_webhook_verify_token_here

# ==========================================
# Rate Limiting
# ==========================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Generate Webhook Verify Token:**
```bash
# On Linux/Mac:
openssl rand -hex 32

# On Windows PowerShell:
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

---

### Step 3: How Your Application Uses These Credentials

Your application is **already configured** to use these credentials! Here's how:

#### 3.1 WhatsApp Service (`services/whatsappService.js`)

The service automatically reads from `.env`:

```javascript
// This happens automatically when service is created
this.apiToken = process.env.WHATSAPP_API_TOKEN;
this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
this.businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID;
this.appSecret = process.env.WHATSAPP_APP_SECRET;
this.webhookVerifyToken = process.env.WEBHOOK_VERIFY_TOKEN;

// Test mode is automatically disabled if credentials exist
this.testMode = process.env.TEST_MODE === 'true' || !this.apiToken;
```

**What this means:**
- ✅ Once you add credentials to `.env`, test mode is automatically disabled
- ✅ All API calls will go to Meta's WhatsApp Cloud API
- ✅ No code changes needed!

#### 3.2 Message Sending Flow

When you send a message from your dashboard:

```
User clicks "Send" 
  → Controller calls whatsappService.sendMessage()
  → Service checks: if (this.testMode) → NO (credentials exist)
  → Service calls Meta API: POST https://graph.facebook.com/v18.0/{PHONE_NUMBER_ID}/messages
  → Meta sends message to WhatsApp user
  → Webhook receives status update
  → Dashboard shows message status
```

#### 3.3 Webhook Flow

When someone sends you a message:

```
WhatsApp user sends message
  → Meta receives message
  → Meta sends webhook to: https://your-domain.com/api/webhook
  → Your webhook route verifies signature
  → Service processes webhook
  → Message saved to database
  → Dashboard shows new message
```

---

### Step 4: Set Up Webhook (For Receiving Messages)

#### Option A: Local Testing with ngrok

1. **Install ngrok:**
   ```bash
   # Download from: https://ngrok.com/download
   # Extract and add to PATH
   ```

2. **Start your backend:**
   ```bash
   npm start
   ```

3. **Start ngrok in another terminal:**
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

5. **Configure in Meta Dashboard:**
   - Go to: **App Dashboard** → **WhatsApp** → **Configuration**
   - Or: **Use cases** → **Customize** → **Configuration**
   - Click **"Edit"** next to Webhook
   - **Callback URL:** `https://abc123.ngrok.io/api/webhook`
   - **Verify token:** (same as `WEBHOOK_VERIFY_TOKEN` in `.env`)
   - Click **"Verify and Save"**

6. **Subscribe to Webhook Fields:**
   - In Configuration page, scroll to **"Webhook fields"**
   - Check:
     - ✅ `messages` (incoming messages and status updates)
     - ✅ `message_template_status_update` (template approval status)
     - ✅ `message_template_quality_update` (template quality changes)
   - Click **"Save"**

#### Option B: Production (Deployed Server)

1. Deploy your backend to cloud (Render, Railway, Heroku, etc.)
2. Use your production URL: `https://your-domain.com/api/webhook`
3. Configure in Meta Dashboard (same steps as above)

---

### Step 5: Verify Integration

#### 5.1 Check Configuration

Your app has a built-in configuration checker. Start your server:

```bash
npm start
```

Look for these logs:
```
✅ WhatsApp Service initialized
✅ Provider: meta
✅ Test Mode: false
✅ API configured successfully
```

If you see errors about missing credentials, check your `.env` file.

#### 5.2 Test Sending a Message

**Via Dashboard:**
1. Start frontend: `cd frontend && npm run dev`
2. Login: `admin@test.com` / `admin123`
3. Go to **Contacts** → Select a contact
4. Send a message
5. **Check your WhatsApp** - message should arrive!

**Via API:**
```bash
# First, get JWT token by logging in
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}'

# Use the token to send message
curl -X POST http://localhost:3000/api/messages/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "to": "1234567890",
    "message": "Hello from WhatsApp Injaaz!"
  }'
```

**Important:** Replace `1234567890` with your WhatsApp number (country code + number, no +)

#### 5.3 Test Receiving Messages

1. **Send a message TO your test number:**
   - Open WhatsApp on your phone
   - Send message to your test phone number (shown in Meta API Setup page)

2. **Check backend logs:**
   ```
   📥 Webhook event received
   📩 Incoming message from 1234567890: Hello!
   ```

3. **Check dashboard:**
   - Go to **Messages** page
   - You should see the incoming message

---

## 🔄 Application Integration Flow

### Complete Message Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER SENDS MESSAGE                        │
│              (via Dashboard or API)                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Controller (e.g., messageController.js)        │
│              - Validates request                             │
│              - Gets contact from database                     │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              WhatsAppService.sendMessage()                   │
│              - Formats phone number                           │
│              - Builds API payload                             │
│              - Calls Meta API                                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Meta WhatsApp Cloud API                         │
│              POST /{PHONE_NUMBER_ID}/messages                │
│              Authorization: Bearer {TOKEN}                   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Meta sends message to WhatsApp user              │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Meta sends webhook to your server                │
│              POST /api/webhook                                │
│              - Status: sent, delivered, read                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Webhook Handler (routes/webhook.js)              │
│              - Verifies signature                             │
│              - Processes webhook data                         │
│              - Updates message status in database             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Dashboard shows updated status                   │
│              (via WebSocket or polling)                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Key Files in Your Application

### 1. `services/whatsappService.js`
**Purpose:** Main service for all WhatsApp API interactions

**Key Methods:**
- `sendMessage(to, message)` - Send text message
- `sendTemplateMessage(to, templateName, language, components)` - Send template
- `verifyWebhook(query)` - Verify webhook during setup
- `processWebhook(data)` - Process incoming webhooks
- `verifyWebhookSignature(body, signature)` - Security verification

**How it uses credentials:**
```javascript
// Reads from .env automatically
this.apiToken = process.env.WHATSAPP_API_TOKEN;
this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

// Makes API calls to Meta
const url = `${this.graphApiUrl}/${this.phoneNumberId}/messages`;
await axios.post(url, payload, {
  headers: {
    'Authorization': `Bearer ${this.apiToken}`,
    'Content-Type': 'application/json'
  }
});
```

### 2. `routes/webhook.js`
**Purpose:** Receives webhooks from Meta

**Endpoints:**
- `GET /api/webhook` - Webhook verification (Meta calls this first)
- `POST /api/webhook` - Receives message and status updates

**How it uses credentials:**
```javascript
// Verifies webhook using token from .env
const result = whatsappService.verifyWebhook(req.query);
// Verifies signature using app secret
whatsappService.verifyWebhookSignature(rawBody, signature);
```

### 3. `controllers/messageController.js`
**Purpose:** Handles message sending from dashboard/API

**How it uses service:**
```javascript
const whatsappService = require('../services/whatsappService');

// Sends message via service
const result = await whatsappService.sendMessage(phoneNumber, message);
```

### 4. `controllers/broadcastController.js`
**Purpose:** Handles bulk message sending

**How it uses service:**
```javascript
// Sends messages in queue
for (const recipient of recipients) {
  await whatsappService.sendMessage(recipient.phoneNumber, message);
}
```

---

## ✅ Integration Checklist

- [ ] ✅ Got credentials from Meta dashboard
- [ ] ✅ Created permanent system user token
- [ ] ✅ Updated `.env` file with all credentials
- [ ] ✅ Set `TEST_MODE=false`
- [ ] ✅ Generated `WEBHOOK_VERIFY_TOKEN`
- [ ] ✅ Set up ngrok (for local testing) or deployed server
- [ ] ✅ Configured webhook in Meta dashboard
- [ ] ✅ Subscribed to webhook fields
- [ ] ✅ Started backend server
- [ ] ✅ Tested sending message (received on WhatsApp)
- [ ] ✅ Tested receiving message (webhook works)
- [ ] ✅ Verified message appears in dashboard

---

## 🚨 Common Integration Issues

### Issue: "Invalid access token"

**Check:**
- ✅ Using permanent system user token (not temporary)
- ✅ Token hasn't expired
- ✅ Token has correct permissions
- ✅ No extra spaces in `.env` file

**Solution:**
```bash
# Check your .env file
cat .env | grep WHATSAPP_API_TOKEN

# Make sure no quotes around value
WHATSAPP_API_TOKEN=your_token_here  # ✅ Correct
WHATSAPP_API_TOKEN="your_token_here"  # ❌ Wrong
```

### Issue: "Phone number not registered"

**Check:**
- ✅ Using `PHONE_NUMBER_ID` (not your actual phone number)
- ✅ ID is correct (from API Setup page)
- ✅ No typos in `.env`

**Solution:**
- Go back to Meta API Setup page
- Copy Phone Number ID again
- Update `.env` file
- Restart server

### Issue: "Webhook verification failed"

**Check:**
- ✅ `WEBHOOK_VERIFY_TOKEN` matches in `.env` and Meta dashboard
- ✅ Webhook URL is correct (https, not http)
- ✅ Backend is running and accessible
- ✅ ngrok is running (if testing locally)

**Solution:**
```bash
# Verify token matches
echo $WEBHOOK_VERIFY_TOKEN  # Check in .env
# Compare with Meta dashboard

# Test webhook endpoint
curl https://your-ngrok-url.ngrok.io/api/webhook?hub.verify_token=YOUR_TOKEN&hub.challenge=test123
# Should return: test123
```

### Issue: "Test mode still active"

**Check:**
- ✅ `TEST_MODE=false` in `.env`
- ✅ Credentials are present
- ✅ Server restarted after `.env` changes

**Solution:**
```bash
# Check test mode
grep TEST_MODE .env
# Should show: TEST_MODE=false

# Restart server
npm start
# Look for: "Test Mode: false" in logs
```

---

## 🎯 Next Steps After Integration

1. **Test All Features:**
   - Send individual messages
   - Send broadcasts
   - Receive messages
   - Check status updates
   - Test templates

2. **Create Templates:**
   - Go to Templates page in dashboard
   - Create templates for your use cases
   - Submit for Meta approval
   - Wait for approval (minutes to hours)

3. **Monitor Logs:**
   - Watch backend logs for errors
   - Check webhook delivery
   - Monitor message status updates

4. **Production Deployment:**
   - Deploy backend to cloud
   - Update webhook URL in Meta dashboard
   - Set up monitoring
   - Configure backups

---

## 📞 Need Help?

- **Check logs:** `npm start` shows detailed logs
- **Test mode:** Set `TEST_MODE=true` to debug without API calls
- **Meta Docs:** https://developers.facebook.com/docs/whatsapp
- **Your app docs:** See `HOW_TO_TEST.md` for testing steps

---

**Your application is ready! Just add the credentials and you're good to go! 🚀**
