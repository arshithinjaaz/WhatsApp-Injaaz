# Meta WhatsApp Cloud API Setup Guide

This guide walks you through setting up the Meta WhatsApp Cloud API for production use.

## Prerequisites

1. A Facebook account
2. A Meta Business account
3. A phone number that can receive SMS (for verification)

---

## Step 1: Create a Meta App

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Click **"My Apps"** → **"Create App"**
3. Select **"Business"** as the app type
4. Fill in the app details:
   - App name: "WhatsApp Injaaz" (or your preferred name)
   - App contact email: Your email
   - Business Account: Select or create one
5. Click **"Create App"**

---

## Step 2: Add WhatsApp Product

1. In your app dashboard, click **"Add Products"**
2. Find **"WhatsApp"** and click **"Set Up"**
3. You'll be taken to the WhatsApp setup page

---

## Step 3: Configure WhatsApp Business

### Get Your Credentials

1. In the WhatsApp section, go to **"API Setup"**
2. You'll see:
   - **Phone Number ID**: `WHATSAPP_PHONE_NUMBER_ID`
   - **WhatsApp Business Account ID**: `WHATSAPP_BUSINESS_ACCOUNT_ID`
   - **Temporary Access Token**: (valid for 24 hours)

### Generate Permanent Access Token

1. Go to **"Business Settings"** → **"System Users"**
2. Click **"Add"** to create a system user
3. Name it (e.g., "WhatsApp API User")
4. Select **"Admin"** role
5. Click **"Add Assets"** → Select your WhatsApp Business Account
6. Enable **"Full Control"**
7. Click **"Generate New Token"**
8. Select these permissions:
   - `whatsapp_business_management`
   - `whatsapp_business_messaging`
9. Copy this token - this is your `WHATSAPP_API_TOKEN`

### Get App Secret

1. Go to your app's **"Settings"** → **"Basic"**
2. Click **"Show"** next to App Secret
3. This is your `WHATSAPP_APP_SECRET` (for webhook verification)

---

## Step 4: Add a Phone Number

### Option A: Use Test Number (Free)

Meta provides a test phone number for development:
- Go to **"API Setup"**
- Use the provided test number
- You can only send to verified numbers in test mode

### Option B: Add Your Business Number (Production)

1. Go to **"Phone Numbers"** → **"Add Phone Number"**
2. Enter your business phone number
3. Verify via SMS or voice call
4. Complete the business verification process

---

## Step 5: Configure Webhook

### Set Up Webhook URL

1. Go to **"Configuration"** → **"Webhook"**
2. Click **"Edit"**
3. Enter your webhook URL:
   ```
   https://your-domain.com/api/webhook
   ```
4. Enter your verify token (same as `WEBHOOK_VERIFY_TOKEN` in .env)
5. Click **"Verify and Save"**

### Subscribe to Webhook Events

Select these webhook fields:
- `messages` - Incoming messages
- `message_template_status_update` - Template status changes

---

## Step 6: Update Your .env File

```env
# Disable test mode
TEST_MODE=false

# Meta WhatsApp Cloud API
WHATSAPP_PROVIDER=meta
WHATSAPP_API_TOKEN=your_permanent_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_APP_SECRET=your_app_secret

# Webhook
WEBHOOK_VERIFY_TOKEN=your_random_verify_token
```

---

## Step 7: Create Message Templates

WhatsApp requires pre-approved templates for outbound messaging.

### Via Dashboard

1. Go to **"Message Templates"** in WhatsApp Manager
2. Click **"Create Template"**
3. Fill in:
   - Name (lowercase, underscores only)
   - Category (Marketing/Utility/Authentication)
   - Language
   - Header (optional)
   - Body (with variables like {{1}}, {{2}})
   - Footer (optional)
   - Buttons (optional)
4. Submit for approval

### Via API (Our App)

1. Create templates in the Templates page
2. Click "Submit for Approval"
3. Wait for Meta to approve (usually minutes to hours)

---

## Template Guidelines

### Approved Content
- Order updates and confirmations
- Appointment reminders
- Shipping notifications
- Account updates
- Two-factor authentication

### Prohibited Content
- Spam or promotional without consent
- Adult content
- Illegal products/services
- Deceptive content

### Best Practices
- Keep messages concise
- Include opt-out instructions
- Use personalization variables
- Match the template category to content

---

## Testing Your Setup

### 1. Test Webhook

```bash
# Check webhook status
curl https://your-domain.com/api/webhook/status
```

### 2. Send Test Message

```javascript
// Using approved template
POST /api/broadcast
{
  "name": "Test Broadcast",
  "template": "your_approved_template",
  "contacts": ["contact_id"]
}
```

### 3. Check Message Status

Messages go through these statuses:
- `sent` - Message sent to WhatsApp servers
- `delivered` - Delivered to recipient's device
- `read` - Recipient opened the message
- `failed` - Delivery failed

---

## Pricing

WhatsApp Business API uses conversation-based pricing:

| Conversation Type | Price (USD) |
|------------------|-------------|
| Marketing | $0.02 - $0.08 |
| Utility | $0.01 - $0.03 |
| Authentication | $0.01 - $0.02 |
| Service (user-initiated) | Free first 1000/month |

Prices vary by country. Check [Meta's pricing page](https://developers.facebook.com/docs/whatsapp/pricing) for details.

---

## Troubleshooting

### "Access token has expired"
- Generate a new permanent token from System Users

### "Phone number not verified"
- Complete the phone number verification process

### "Template rejected"
- Review Meta's template guidelines
- Make sure content matches the category
- Add example values for variables

### "Webhook verification failed"
- Ensure `WEBHOOK_VERIFY_TOKEN` matches what you entered in Meta
- Check that your server is publicly accessible
- Verify SSL certificate is valid

### "Message failed to send"
- Check if recipient has WhatsApp
- Verify phone number format (with country code, no +)
- Ensure template is approved

---

## Resources

- [WhatsApp Business API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [Message Template Guidelines](https://developers.facebook.com/docs/whatsapp/message-templates/guidelines)
- [Webhook Reference](https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks)
- [API Rate Limits](https://developers.facebook.com/docs/whatsapp/cloud-api/reference/rate-limits)
