# How to Send WhatsApp Messages Using Approved Templates

## Overview

Templates are required for sending messages outside the 24-hour customer service window or to contacts who haven't messaged you. This guide shows you how to send template messages.

---

## Prerequisites

1. ✅ **Approved Template** - Template must be approved by Meta (status: `APPROVED`)
2. ✅ **Contact Exists** - Contact must be in your database
3. ✅ **Valid Credentials** - WhatsApp API credentials configured

---

## Method 1: Send Template to Individual Contact (WhatsApp Dashboard)

### Step-by-Step Guide

#### When 24-Hour Window is Closed:
1. Go to **WhatsApp Dashboard** (`/home/whatsapp`)
2. Select a contact (the one you want to message)
3. You'll see a warning: **"24-hour window closed"**
4. Click **"Send Template Message"** button
5. **Select Template**: Choose an approved template from dropdown
6. **Fill Variables**: Enter values for template variables (if any)
   - Variable `{{1}}` is auto-filled with contact name if available
7. **Preview**: See how the message will look
8. Click **"Send Template"**

**Note:** This sends the template to just this one contact (not a broadcast).

---

## Method 2: Send via Broadcasts Page (Bulk Sending)

### Step-by-Step Guide

#### Step 1: Go to Broadcasts Page
1. Navigate to **Broadcasts** (`/home/broadcasts`)
2. Click **"New Broadcast"** button

#### Step 2: Create Broadcast
1. **Campaign Name**: Enter a name for your broadcast (e.g., "Welcome Message Campaign")

2. **Message Type**: Select **"Use Template"** (default)

3. **Select Template**:
   - Choose an **approved template** from the dropdown
   - Only templates with status `APPROVED` will appear
   - If no templates appear, you need to:
     - Create a template in **Templates** page
     - Submit it to Meta for approval
     - Wait for approval (usually minutes to hours)

4. **Fill Template Variables**:
   - If your template has variables (e.g., `{{1}}`, `{{2}}`), you'll see input fields
   - Fill in the values for each variable
   - Example: If template says "Hello {{1}}!", enter the name in variable field

5. **Select Recipients**:
   - **Option A**: Select individual contacts
   - **Option B**: Select tags (sends to all contacts with that tag)
   - **Option C**: Select both contacts and tags

6. **Send Type**:
   - **Send Now**: Messages sent immediately
   - **Schedule**: Set a date/time for future sending

#### Step 3: Send
- Click **"Send Broadcast"** or **"Schedule Broadcast"**
- Messages will be queued and sent
- You can track progress in the Broadcasts page

---

## Method 2: Send via API (Programmatic)

### Endpoint: `POST /api/broadcast/send`

### Request Body

```json
{
  "name": "My Template Campaign",
  "templateId": "template_id_here",
  "templateVariables": {
    "1": "John",
    "2": "ORD-12345"
  },
  "contactIds": ["contact_id_1", "contact_id_2"],
  "tagIds": ["tag_id_1"]
}
```

### Example with cURL

```bash
curl -X POST http://localhost:3000/api/broadcast/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Welcome Campaign",
    "templateId": "507f1f77bcf86cd799439011",
    "templateVariables": {
      "1": "John Doe",
      "2": "Welcome!"
    },
    "contactIds": ["507f1f77bcf86cd799439012"]
  }'
```

### Example with JavaScript/Node.js

```javascript
const axios = require('axios');

async function sendTemplateMessage() {
  try {
    const response = await axios.post('http://localhost:3000/api/broadcast/send', {
      name: 'Welcome Campaign',
      templateId: '507f1f77bcf86cd799439011',
      templateVariables: {
        '1': 'John Doe',
        '2': 'Welcome!'
      },
      contactIds: ['507f1f77bcf86cd799439012']
    }, {
      headers: {
        'Authorization': `Bearer ${yourJwtToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Broadcast sent:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}
```

---

## Understanding Template Variables

### How Variables Work

Templates can have variables like `{{1}}`, `{{2}}`, etc. When sending, you provide values for these variables.

**Example Template:**
```
Body: "Hello {{1}}! Your order {{2}} is ready for pickup."
```

**When Sending:**
```json
{
  "templateVariables": {
    "1": "John",
    "2": "ORD-12345"
  }
}
```

**Result Message:**
```
Hello John! Your order ORD-12345 is ready for pickup.
```

### Variable Mapping

- `{{1}}` → `templateVariables["1"]`
- `{{2}}` → `templateVariables["2"]`
- And so on...

**Important:** Variables must be numbered sequentially starting from `1`.

---

## Template Components

Templates can have multiple components:

### 1. Header (Optional)
- Text, Image, Video, or Document
- Can have 1 variable: `{{1}}`

### 2. Body (Required)
- Main message content
- Can have multiple variables: `{{1}}`, `{{2}}`, etc.

### 3. Footer (Optional)
- Small text at bottom
- No variables allowed

### 4. Buttons (Optional)
- Quick Reply buttons
- URL buttons
- Call buttons

**Note:** When sending, you only need to provide variables for the Body and Header (if it has variables).

---

## Complete Example

### Template Structure

**Template Name:** `order_update`
**Status:** `APPROVED`
**Category:** `UTILITY`
**Language:** `en`

**Components:**
- **Header:** "Order Update"
- **Body:** "Hello {{1}}, your order {{2}} has been shipped. Tracking: {{3}}"
- **Footer:** "Reply STOP to unsubscribe"

### Sending the Template

**Via Broadcasts Page:**
1. Select template: `order_update`
2. Fill variables:
   - Variable 1: "John"
   - Variable 2: "ORD-12345"
   - Variable 3: "TRACK-ABC123"
3. Select contacts
4. Send

**Via API:**
```json
{
  "name": "Order Update Campaign",
  "templateId": "order_update_template_id",
  "templateVariables": {
    "1": "John",
    "2": "ORD-12345",
    "3": "TRACK-ABC123"
  },
  "contactIds": ["contact_id_here"]
}
```

---

## Checking Template Status

Before sending, ensure your template is approved:

1. Go to **Templates** page (`/home/templates`)
2. Find your template
3. Check status:
   - ✅ **APPROVED** - Ready to use
   - ⏳ **PENDING** - Waiting for Meta approval
   - ❌ **REJECTED** - Not approved (check rejection reason)

**Or via API:**
```bash
GET /api/templates/:id/status
```

---

## Troubleshooting

### Error: "Template not found"
- **Solution:** Ensure template exists and you're using the correct `templateId`

### Error: "Template not approved"
- **Solution:** Only templates with status `APPROVED` can be sent. Wait for approval or check rejection reason.

### Error: "Invalid template variables"
- **Solution:** Ensure all required variables are provided and numbered correctly (1, 2, 3...)

### Error: "Contact not found"
- **Solution:** Ensure contacts exist in your database before sending

### Error: "Rate limit exceeded"
- **Solution:** Wait a few minutes and try again. Broadcasts are rate-limited.

---

## Best Practices

1. **Test First**: Send to a test contact before broadcasting to many
2. **Check Approval**: Always verify template is `APPROVED` before sending
3. **Variable Values**: Ensure variable values match the template's example values
4. **Rate Limiting**: Don't send too many messages at once (use scheduling)
5. **Contact Consent**: Ensure contacts have opted in to receive messages

---

## Quick Reference

### Broadcast API Endpoints

- **Send Now**: `POST /api/broadcast/send`
- **Schedule**: `POST /api/broadcast/schedule`
- **History**: `GET /api/broadcast/history`
- **Get Broadcast**: `GET /api/broadcast/:id`

### Template API Endpoints

- **List Templates**: `GET /api/templates?status=APPROVED`
- **Get Template**: `GET /api/templates/:id`
- **Check Status**: `GET /api/templates/:id/status`
- **Sync from Meta**: `POST /api/templates/sync`

---

## Summary

**To send a template message to an individual contact:**

1. ✅ Have an approved template
2. ✅ Go to WhatsApp Dashboard (`/home/whatsapp`)
3. ✅ Select the contact
4. ✅ Click **"Send Template Message"** (when window is closed)
5. ✅ Select template and fill variables
6. ✅ Send!

**To send a template message to multiple contacts:**

1. ✅ Have an approved template
2. ✅ Go to Broadcasts → New Broadcast
3. ✅ Select template and fill variables
4. ✅ Select recipients (can be one or many)
5. ✅ Send!

**Or use API:**
```bash
POST /api/broadcast/send
{
  "name": "Campaign Name",
  "templateId": "template_id",
  "templateVariables": { "1": "value1" },
  "contactIds": ["contact_id"]
}
```

---

## Related Documentation

- `docs/TEAM_MESSAGE_TEMPLATES_GUIDE.md` - Creating templates
- `docs/MESSAGE_SENDING_STATUS.md` - Message sending capabilities
- `WHATSAPP_BROADCAST_REQUIREMENTS.md` - Broadcast requirements
