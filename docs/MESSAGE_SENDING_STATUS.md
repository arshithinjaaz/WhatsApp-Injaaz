# Message Sending Status & Capabilities

## ✅ Current Status

**Your application CAN send messages**, but with important WhatsApp Business API limitations.

---

## 🔧 Configuration Status

**✅ Production Mode:** Enabled
- API Token: ✓ Configured
- Phone Number ID: ✓ Configured  
- Business Account ID: ✓ Configured
- App Secret: ✓ Configured
- Webhook Token: ✓ Configured

**Status:** Ready to send real WhatsApp messages

---

## 📱 Message Sending Capabilities

### ✅ What You CAN Do:

1. **Send Text Messages** (within 24-hour window)
   - ✅ Reply to contacts who messaged you within last 24 hours
   - ✅ Free-form text messages
   - ✅ No template required
   - ✅ **FREE** (no charges)

2. **Send Template Messages** (anytime)
   - ✅ Send to any contact (even if they haven't messaged you)
   - ✅ Send after 24-hour window expires
   - ✅ Requires **approved templates** from Meta
   - ⚠️ **CHARGED** per message (varies by country)

3. **Send Broadcasts**
   - ✅ Send to multiple contacts at once
   - ✅ Use templates for outbound broadcasts
   - ✅ Queue system handles rate limiting

---

## ⚠️ Important Limitations

### 24-Hour Customer Service Window

**When Window is OPEN** (contact messaged you within 24 hours):
- ✅ Can send **any type of message** (text, media, etc.)
- ✅ No template required
- ✅ **FREE**

**When Window is CLOSED** (24+ hours since last message):
- ❌ **CANNOT** send free-form text messages
- ✅ **MUST** use approved templates
- ⚠️ Template messages are **CHARGED**

### First Contact / New Contacts

**For contacts who have NEVER messaged you:**
- ❌ **CANNOT** send free-form text messages
- ✅ **MUST** use approved templates
- ⚠️ This is WhatsApp's policy to prevent spam

---

## 🎯 How to Send Messages

### Option 1: Send via Dashboard (24-hour window only)

**Steps:**
1. Go to **WhatsApp Dashboard** (`/home/whatsapp`)
2. Select a contact who messaged you within 24 hours
3. Type your message
4. Click Send

**Requirements:**
- Contact must exist in your database
- Contact must have messaged you within 24 hours
- Contact must not be opted out

### Option 2: Send Template Message (anytime)

**Steps:**
1. Create a template in **Templates** page (`/home/templates`)
2. Submit template to Meta for approval
3. Wait for approval (usually minutes to hours)
4. Use template to send message via:
   - **Broadcasts** page (bulk sending)
   - **API** endpoint (programmatic)

**Requirements:**
- Template must be **APPROVED** by Meta
- Template must match the category (UTILITY, MARKETING, AUTHENTICATION)

### Option 3: Send via API

**Endpoint:** `POST /api/messages/send`

```javascript
{
  "phoneNumber": "1234567890",  // With country code, no +
  "message": "Your message text",
  "contactId": "contact_id_here",  // Optional
  "type": "manual"
}
```

**Requirements:**
- Contact must exist in database
- Must be within 24-hour window OR use template
- Contact must not be opted out

---

## 📊 24-Hour Window Checking (Implemented)

### What the App Does Now:

1. **24-Hour Window Check**
   - ✅ App checks if contact is within 24-hour window before sending
   - ✅ Backend returns `code: 'WINDOW_CLOSED'` when outside window
   - ✅ Frontend shows a warning banner when the window is closed
   - ✅ Message input is disabled when window is closed; user is directed to use Broadcasts (templates)

2. **Send Status API**
   - ✅ `GET /api/contacts/:id/send-status` returns `canSendNormalMessage`, `lastInboundAt`, `windowClosesAt`, and a `hint`
   - ✅ Used by WhatsApp Dashboard to show the warning and disable the input

3. **Webhook Updates**
   - ✅ Inbound messages update `contact.lastMessageAt` and `contact.lastMessageType = 'inbound'` so the 24-hour window is tracked

---

## ✅ What Works Right Now

### Scenario 1: Contact Messaged You Recently (< 24 hours)
- ✅ **CAN send** free-form text messages
- ✅ **Works** via dashboard or API
- ✅ **FREE**

### Scenario 2: Contact Messaged You Long Ago (> 24 hours)
- ❌ **CANNOT send** free-form text (will fail)
- ✅ **CAN send** approved template message
- ⚠️ **CHARGED** per message

### Scenario 3: New Contact (Never Messaged You)
- ❌ **CANNOT send** free-form text (will fail)
- ✅ **CAN send** approved template message
- ⚠️ **CHARGED** per message

---

## 🚀 Recommendations

### To Send Messages Successfully:

1. **For Replies (< 24 hours):**
   - ✅ Use dashboard or API
   - ✅ Send free-form text messages
   - ✅ No template needed

2. **For Outbound Messages (> 24 hours or new contacts):**
   - ✅ Create UTILITY template
   - ✅ Submit to Meta for approval
   - ✅ Wait for approval
   - ✅ Use template to send message

3. **For Broadcasts:**
   - ✅ Always use templates
   - ✅ Ensure templates are approved
   - ✅ Use Broadcasts page

---

## 🧪 Testing

### Test Message Sending:

1. **Create a test contact:**
   ```bash
   # Via API or dashboard
   POST /api/contacts
   {
     "name": "Test User",
     "phoneNumber": "1234567890",  // Your test number
     "email": "test@example.com"
   }
   ```

2. **Send test message:**
   - If contact messaged you: Use dashboard
   - If new contact: Create and use approved template

3. **Check message status:**
   - Go to **Messages** page
   - Check status: `sent`, `delivered`, `read`, or `failed`

---

## 📝 Summary

**✅ Your app CAN send messages, BUT:**

- **Within 24 hours:** ✅ Free-form text messages work
- **After 24 hours:** ❌ Must use approved templates
- **New contacts:** ❌ Must use approved templates
- **Templates:** ⚠️ Must be approved by Meta first

**Current Status:** 
- ✅ Production credentials configured
- ✅ Message sending functionality implemented
- ⚠️ Missing 24-hour window validation
- ⚠️ Missing automatic template fallback

**To send messages successfully:**
1. Ensure contact exists
2. Check if within 24-hour window
3. If not, use approved template
4. Monitor message status

---

## 🔗 Related Documentation

- `WHATSAPP_BROADCAST_REQUIREMENTS.md` - Complete requirements
- `docs/WHATSAPP_API_IMPLEMENTATION_GUIDE.md` - API details
- `docs/TEAM_MESSAGE_TEMPLATES_GUIDE.md` - Template guide
