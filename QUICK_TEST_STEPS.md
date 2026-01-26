# 🚀 Quick Test Steps - WhatsApp Injaaz

## ⚡ 5-Minute Quick Start

### 1. Get Free Test Account (5 min)
```
1. Go to: https://developers.facebook.com/
2. Create App → Select "Business"
3. Add "WhatsApp" product
4. Go to "API Setup"
5. Send test message to your WhatsApp
6. Copy: Phone Number ID, Business Account ID, Access Token
```

### 2. Create Permanent Token (10 min)
```
1. Go to: https://business.facebook.com/settings/system-users
2. Create System User (Admin role)
3. Assign Assets (your app + WhatsApp account)
4. Generate Token with permissions:
   - business_management
   - whatsapp_business_management
   - whatsapp_business_messaging
5. Copy token (you won't see it again!)
```

### 3. Update .env File
```env
TEST_MODE=false
WHATSAPP_API_TOKEN=your_permanent_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_APP_SECRET=your_app_secret
WEBHOOK_VERIFY_TOKEN=random_string_12345
```

### 4. Set Up Webhook (ngrok)
```bash
# Terminal 1: Start backend
npm start

# Terminal 2: Start ngrok
ngrok http 3000

# Copy HTTPS URL (e.g., https://abc123.ngrok.io)
```

### 5. Configure Webhook in Meta
```
1. Go to: App Dashboard → WhatsApp → Configuration
2. Webhook URL: https://abc123.ngrok.io/api/webhook
3. Verify Token: (same as WEBHOOK_VERIFY_TOKEN)
4. Subscribe to: messages, message_template_status_update
```

### 6. Test It!
```bash
# Start frontend
cd frontend && npm run dev

# Login: admin@test.com / admin123
# Send a message from dashboard
# Check your WhatsApp! 📱
```

---

## ✅ Testing Checklist

- [ ] Can send messages
- [ ] Can receive messages (webhook)
- [ ] Messages appear in dashboard
- [ ] Broadcast works
- [ ] Templates can be created
- [ ] Status updates work

---

## 🆘 Quick Troubleshooting

**"Invalid token"** → Use permanent system user token, not temporary

**"Webhook failed"** → Check ngrok URL and verify token match

**"No message received"** → Reply to test message first (opens 24h window)

**"Template not working"** → Wait for approval (can take hours)

---

**Full Guide:** See `HOW_TO_TEST.md` for detailed steps
