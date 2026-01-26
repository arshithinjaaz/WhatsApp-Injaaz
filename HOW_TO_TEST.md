# How to Test Your WhatsApp Application - Step by Step

This guide shows you how to test your WhatsApp Injaaz application with **real WhatsApp messages** using Meta's free test account.

---

## 🎯 Quick Start: Test with Free Meta Test Account

### Step 1: Create Meta Developer Account (5 minutes)

1. **Go to Meta for Developers**
   - Visit: https://developers.facebook.com/
   - Click **"Get Started"** or **"Log In"**
   - Use your Facebook account to log in

2. **Register as Developer** (if first time)
   - Click **"My Apps"** → **"Create App"**
   - Select **"Business"** as app type
   - Fill in:
     - App name: `WhatsApp Injaaz Test`
     - App contact email: Your email
   - Click **"Create App"**

### Step 2: Add WhatsApp Product (2 minutes)

1. In your app dashboard, click **"Add Products"**
2. Find **"WhatsApp"** and click **"Set Up"**
3. You'll be taken to WhatsApp setup page

### Step 3: Get Your Test Credentials (3 minutes)

1. **Go to API Setup**
   - In your app dashboard, click **"WhatsApp"** → **"API Setup"**
   - Or: **"Use cases"** → **"Customize"** → **"API Setup"**

2. **Send Test Message** (to get test number)
   - Click **"Start using the API"** button
   - Follow Step 1: Send test message
   - Enter your WhatsApp number (the one you'll receive messages on)
   - Click **"Send Message"**
   - You'll receive a `hello_world` template message on your WhatsApp

3. **Copy Your Credentials**
   - **Phone Number ID**: Found in API Setup page (e.g., `123456789012345`)
   - **WhatsApp Business Account ID**: Found in API Setup page (e.g., `987654321098765`)
   - **Temporary Access Token**: Found in API Setup page (valid for 24 hours)

### Step 4: Create Permanent Access Token (10 minutes)

**Why?** The temporary token expires in 24 hours. You need a permanent one.

1. **Create System User**
   - Go to: https://business.facebook.com/settings/system-users
   - Click **"+Add"** button
   - Enter name: `WhatsApp API User`
   - Select role: **"Admin"**
   - Click **"Create"**

2. **Assign Assets**
   - Click on the system user you just created
   - Click **"Assign Assets"**
   - Select your app
   - Toggle **"Manage app"** under **"Full control"**
   - Select your WhatsApp Business Account
   - Toggle **"Manage WhatsApp Business Accounts"** under **"Full control"**
   - Click **"Assign assets"**

3. **Generate Token**
   - Back in System Users, click **"Generate token"**
   - Select your app
   - Choose expiration: **"Never"** (or set custom date)
   - Add these permissions:
     - `business_management`
     - `whatsapp_business_management`
     - `whatsapp_business_messaging`
   - Click **"Generate token"**
   - **COPY THE TOKEN** (you won't see it again!)

4. **Get App Secret**
   - Go to: https://developers.facebook.com/apps/
   - Select your app
   - Go to **"Settings"** → **"Basic"**
   - Click **"Show"** next to App Secret
   - Copy the App Secret

### Step 5: Configure Your Application

1. **Update `.env` file:**

```env
# Disable test mode
TEST_MODE=false

# Meta WhatsApp Cloud API credentials
WHATSAPP_PROVIDER=meta
WHATSAPP_API_TOKEN=your_permanent_system_user_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id_here
WHATSAPP_APP_SECRET=your_app_secret_here

# Webhook (generate a random string)
WEBHOOK_VERIFY_TOKEN=your_random_string_here_12345

# Database
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz

# JWT
JWT_SECRET=your-secret-key
```

2. **Generate Webhook Verify Token:**
   ```bash
   # On Linux/Mac:
   openssl rand -hex 32
   
   # On Windows PowerShell:
   -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
   ```

### Step 6: Set Up Webhook (For Receiving Messages)

#### Option A: Use ngrok (Easiest for Testing)

1. **Install ngrok:**
   - Download: https://ngrok.com/download
   - Extract and add to PATH

2. **Start your backend:**
   ```bash
   npm start
   ```

3. **Start ngrok:**
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

5. **Configure Webhook in Meta:**
   - Go to: https://developers.facebook.com/apps/
   - Select your app → **"WhatsApp"** → **"Configuration"**
   - Click **"Edit"** next to Webhook
   - Callback URL: `https://abc123.ngrok.io/api/webhook`
   - Verify token: (same as `WEBHOOK_VERIFY_TOKEN` in `.env`)
   - Click **"Verify and Save"**

6. **Subscribe to Webhook Fields:**
   - In Configuration page, scroll to **"Webhook fields"**
   - Check:
     - ✅ `messages`
     - ✅ `message_template_status_update`
     - ✅ `message_template_quality_update`
   - Click **"Save"**

#### Option B: Deploy to Cloud (For Production Testing)

- Deploy backend to Render, Railway, or Heroku
- Use your production URL for webhook

### Step 7: Test Your Application

#### Test 1: Send a Test Message via API

1. **Start your backend:**
   ```bash
   npm start
   ```

2. **Send a message using curl:**
   ```bash
   curl -X POST http://localhost:3000/api/messages/send \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -d '{
       "to": "1234567890",
       "message": "Hello from WhatsApp Injaaz!"
     }'
   ```

   **Note:** Replace `1234567890` with your WhatsApp number (country code + number, no +)

3. **Check your WhatsApp** - You should receive the message!

#### Test 2: Test via Dashboard

1. **Start frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Login:**
   - Go to: http://localhost:3001
   - Login with: `admin@test.com` / `admin123`

3. **Send Message:**
   - Go to **"Contacts"** page
   - Click on a contact
   - Send a message
   - Check your WhatsApp!

#### Test 3: Test Broadcast

1. **Create a Broadcast:**
   - Go to **"Broadcasts"** page
   - Click **"Create Broadcast"**
   - Select contacts or tags
   - Enter message
   - Click **"Send"**

2. **Monitor Progress:**
   - Watch the broadcast status
   - Check message delivery in **"Messages"** page

#### Test 4: Test Webhook (Receive Messages)

1. **Send a message TO your test number:**
   - Open WhatsApp on your phone
   - Send a message to your test phone number
   - (You'll see the number in API Setup page)

2. **Check your backend logs:**
   - You should see webhook received
   - Message should appear in dashboard

3. **Check Dashboard:**
   - Go to **"Messages"** page
   - You should see the incoming message

### Step 8: Create and Test Templates

**Important:** Templates are required for sending messages outside 24-hour window.

1. **Create Template via Dashboard:**
   - Go to **"Templates"** page
   - Click **"Create Template"**
   - Fill in:
     - Name: `test_template` (lowercase, underscores only)
     - Category: `UTILITY`
     - Language: `en`
     - Body: `Hello {{1}}, this is a test message!`
   - Click **"Submit for Approval"**

2. **Wait for Approval:**
   - Usually takes minutes to hours
   - Check status in Templates page
   - You'll get webhook when approved

3. **Send Template Message:**
   - Once approved, use it in broadcasts
   - Or send directly via API

---

## 🧪 Testing Checklist

### Basic Functionality
- [ ] ✅ Can send text messages
- [ ] ✅ Can receive messages (webhook works)
- [ ] ✅ Messages appear in dashboard
- [ ] ✅ Message status updates (sent, delivered, read)

### Broadcast Features
- [ ] ✅ Can create broadcast
- [ ] ✅ Can send to multiple contacts
- [ ] ✅ Can filter by tags
- [ ] ✅ Broadcast progress tracking works
- [ ] ✅ Delivery statistics accurate

### Template Features
- [ ] ✅ Can create template
- [ ] ✅ Template submitted to Meta
- [ ] ✅ Template approved
- [ ] ✅ Can send template message
- [ ] ✅ Template variables work

### Contact Management
- [ ] ✅ Can create contact
- [ ] ✅ Can import contacts (CSV)
- [ ] ✅ Can tag contacts
- [ ] ✅ Can filter by tags

### Webhook Features
- [ ] ✅ Webhook verification works
- [ ] ✅ Receives incoming messages
- [ ] ✅ Receives status updates
- [ ] ✅ Receives template status updates

---

## 🚨 Common Issues & Solutions

### Issue: "Invalid access token"

**Solution:**
- Make sure you're using the **permanent system user token**, not temporary
- Check token hasn't expired
- Verify token has correct permissions

### Issue: "Phone number not registered"

**Solution:**
- Make sure you're using the **Phone Number ID** from API Setup, not your actual phone number
- Check `.env` has correct `WHATSAPP_PHONE_NUMBER_ID`

### Issue: "Webhook verification failed"

**Solution:**
- Make sure `WEBHOOK_VERIFY_TOKEN` in `.env` matches the one in Meta dashboard
- Check ngrok URL is correct
- Make sure backend is running and accessible

### Issue: "Message not received"

**Solution:**
- Check you're sending to correct number format (country code + number, no +)
- Make sure you replied to the test message (opens 24-hour window)
- Check backend logs for errors
- Verify `TEST_MODE=false` in `.env`

### Issue: "Template not approved"

**Solution:**
- Wait (can take up to 24 hours)
- Check template follows guidelines
- Make sure template name is lowercase with underscores only
- Check template category is correct

---

## 📱 Test Phone Number Limits

**Free Test Account:**
- ✅ Can send to **verified numbers only** (numbers you've messaged)
- ✅ Relaxed messaging limits
- ✅ No payment method required
- ⚠️ Limited to test purposes

**To Send to Any Number:**
- Complete business verification
- Add payment method
- Upgrade to production account

---

## 🎓 Next Steps After Testing

1. **Complete Business Verification**
   - Required for production use
   - Go to: https://business.facebook.com/
   - Complete verification process

2. **Add Payment Method**
   - Required for sending to unverified numbers
   - Go to: https://business.facebook.com/settings/billing

3. **Create Production Templates**
   - Create templates for your use cases
   - Submit for approval
   - Wait for approval

4. **Deploy to Production**
   - Deploy backend to cloud
   - Deploy frontend
   - Update webhook URL
   - Test end-to-end

---

## 📞 Need Help?

- **Meta Documentation:** https://developers.facebook.com/docs/whatsapp
- **Meta Support:** https://developers.facebook.com/support
- **WhatsApp Manager:** https://business.facebook.com/wa/manage/home/

---

**Happy Testing! 🚀**
