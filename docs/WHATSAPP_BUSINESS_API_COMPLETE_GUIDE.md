# WhatsApp Business API - Complete Documentation Guide

**Source:** Meta for Developers - WhatsApp Business Platform  
**Last Updated:** January 2024  
**Version:** Cloud API v18.0

---

## Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Authentication & Permissions](#authentication--permissions)
4. [Message Templates](#message-templates)
5. [Template Management](#template-management)
6. [Sending Messages](#sending-messages)
7. [Message Types (Complete)](#message-types-complete)
8. [Customer Service Windows](#customer-service-windows)
9. [Message Quality & Delivery](#message-quality--delivery)
10. [Webhooks (Complete)](#webhooks-complete)
11. [Phone Numbers](#phone-numbers)
12. [Business Management API](#business-management-api)
13. [Marketing Messages API](#marketing-messages-api)
14. [Analytics](#analytics)
15. [QR Codes & Message Links](#qr-codes--message-links)
16. [Display Names & Business Profiles](#display-names--business-profiles)
17. [Official Business Accounts](#official-business-accounts)
18. [Rate Limits & Throughput](#rate-limits--throughput)
19. [Messaging Limits](#messaging-limits)
20. [Pricing](#pricing)
21. [Security & Encryption](#security--encryption)
22. [Link Previews](#link-previews)
23. [Policy Enforcement](#policy-enforcement)
24. [Blocking Users](#blocking-users)
25. [Data Privacy & Security](#data-privacy--security)
26. [User Opt-in & Compliance](#user-opt-in--compliance)
27. [Calling API](#calling-api)
28. [Groups API](#groups-api)
29. [Payments API](#payments-api)
30. [Catalogs & Commerce](#catalogs--commerce)
31. [Solution Providers](#solution-providers)
32. [Embedded Signup](#embedded-signup)
33. [Ads That Click to WhatsApp (CTWA)](#ads-that-click-to-whatsapp-ctwa)
34. [Business-Scoped User IDs](#business-scoped-user-ids)
35. [Conversational Components](#conversational-components)
36. [Media Management](#media-management)
37. [Message History](#message-history)
38. [Error Handling & Codes](#error-handling--codes)
39. [Test Resources](#test-resources)
40. [Tools & Integrations](#tools--integrations)
41. [Migration & Support](#migration--support)
42. [Best Practices](#best-practices)
43. [API Reference](#api-reference)

---

## Overview

The WhatsApp Business API (also known as WhatsApp Cloud API) is Meta's official platform for businesses to send and receive messages at scale. It's built on the WhatsApp Business Platform and provides programmatic access to WhatsApp messaging.

### Key Features

- **Cloud-based API** - No need to host your own infrastructure
- **Message Templates** - Pre-approved messages for outbound communication
- **Webhooks** - Real-time notifications for messages and status updates
- **Media Support** - Send images, videos, documents, audio, and more
- **Interactive Messages** - Buttons, lists, and quick replies
- **Conversation-based Pricing** - Pay only for conversations

### Architecture

```
Your Application
    ↓
WhatsApp Cloud API (Meta)
    ↓
WhatsApp Business Platform
    ↓
End Users (WhatsApp)
```

### Requirements

- Meta Business Account
- Facebook Developer Account
- WhatsApp Business Account (WABA)
- Verified Phone Number
- Access Token with appropriate permissions

---

## Getting Started

### Step 1: Create a Meta App

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Click **"My Apps"** → **"Create App"**
3. Select **"Business"** as the app type
4. Fill in app details:
   - App name: Your app name
   - App contact email: Your email
   - Business Account: Select or create one
5. Click **"Create App"**

### Step 2: Add WhatsApp Product

1. In your app dashboard, click **"Add Products"**
2. Find **"WhatsApp"** and click **"Set Up"**
3. You'll be taken to the WhatsApp setup page

### Step 3: Get Your Credentials

From the **"API Setup"** page, you'll get:

- **Phone Number ID**: Your WhatsApp Business phone number identifier
- **WhatsApp Business Account ID**: Your WABA identifier
- **Temporary Access Token**: Valid for 24 hours (for testing)

### Step 4: Generate Permanent Access Token

1. Go to **"Business Settings"** → **"System Users"**
2. Click **"Add"** to create a system user
3. Name it (e.g., "WhatsApp API User")
4. Select **"Admin"** role
5. Click **"Add Assets"** → Select your WhatsApp Business Account
6. Enable **"Full Control"**
7. Click **"Generate New Token"**
8. Select permissions:
   - `whatsapp_business_management`
   - `whatsapp_business_messaging`
9. Copy the token - this is your permanent access token

### Step 5: Configure Webhook

1. Go to **"Configuration"** → **"Webhook"**
2. Click **"Edit"**
3. Enter your webhook URL: `https://your-domain.com/api/webhook`
4. Enter your verify token (random string)
5. Click **"Verify and Save"**
6. Subscribe to webhook fields:
   - `messages` - Incoming messages
   - `message_template_status_update` - Template status changes

---

## Authentication

### Access Tokens

All API requests require an access token in the Authorization header:

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Token Types

1. **Temporary Token** (24 hours)
   - Available in API Setup page
   - Good for testing
   - Expires quickly

2. **System User Token** (Permanent)
   - Generated from Business Settings
   - Recommended for production
   - Can be refreshed

3. **User Token** (Short-lived)
   - For user-specific operations
   - Requires user login

### App Secret

Used for webhook signature verification:

```
X-Hub-Signature-256: sha256=HASH
```

Calculate signature:
```javascript
const crypto = require('crypto');
const signature = crypto
  .createHmac('sha256', APP_SECRET)
  .update(JSON.stringify(payload))
  .digest('hex');
```

---

## Message Templates

### Overview

WhatsApp requires **pre-approved message templates** for outbound messaging (outside the 24-hour window). Templates must be submitted to Meta for approval before use.

### Template Categories

1. **MARKETING**
   - Promotional messages
   - Offers and discounts
   - Product announcements
   - Requires opt-in consent

2. **UTILITY**
   - Order updates
   - Account notifications
   - Shipping confirmations
   - Appointment reminders

3. **AUTHENTICATION**
   - OTP codes
   - Verification codes
   - Login notifications

### Template Components

#### 1. Header (Optional)
- **TEXT**: Text header with optional variable
- **IMAGE**: Image header
- **VIDEO**: Video header
- **DOCUMENT**: Document header

**Limits:**
- Text: 60 characters
- Can include 1 variable: `{{1}}`

#### 2. Body (Required)
- Main message content
- Can include variables: `{{1}}`, `{{2}}`, etc.
- Maximum 1024 characters

**Variable Rules:**
- Use `{{1}}`, `{{2}}`, etc. (sequential numbering)
- Provide example values for approval
- Variables are replaced at send time

#### 3. Footer (Optional)
- Small text at bottom
- Maximum 60 characters
- Good for opt-out instructions

#### 4. Buttons (Optional)
- **QUICK_REPLY**: Quick reply buttons (max 3)
- **URL**: URL button with link
- **PHONE_NUMBER**: Call button
- **COPY_CODE**: Copy code button

**Button Limits:**
- Text: 25 characters
- Max 3 buttons total

### Creating a Template

#### Via API

```javascript
POST https://graph.facebook.com/v18.0/{WABA_ID}/message_templates

{
  "name": "hello_world",
  "category": "UTILITY",
  "language": "en",
  "components": [
    {
      "type": "HEADER",
      "format": "TEXT",
      "text": "Hello {{1}}!"
    },
    {
      "type": "BODY",
      "text": "Welcome to our service. Your order {{2}} is ready for pickup."
    },
    {
      "type": "FOOTER",
      "text": "Reply STOP to unsubscribe"
    }
  ]
}
```

#### Template Name Rules

- Lowercase letters, numbers, and underscores only
- Must be unique per language
- Cannot be changed after creation
- Example: `order_confirmation`, `welcome_message_v2`

### Template Status

- **DRAFT**: Created but not submitted
- **PENDING**: Submitted, awaiting approval
- **APPROVED**: Approved and ready to use
- **REJECTED**: Rejected by Meta (check reason)
- **PAUSED**: Temporarily paused
- **DISABLED**: Disabled by Meta

### Approval Process

1. Submit template via API or dashboard
2. Meta reviews (usually minutes to hours)
3. Status updates via webhook
4. Use approved templates for sending

### Template Guidelines

**Allowed:**
- Order confirmations
- Shipping updates
- Appointment reminders
- Account notifications
- OTP codes

**Prohibited:**
- Spam or unsolicited messages
- Adult content
- Illegal products/services
- Deceptive content
- Misleading information

---

## Template Management

### Template Statuses

Templates can have the following statuses:

- **In-Review**: Template is still under review (up to 24 hours)
- **Rejected**: Template rejected during review or violates policies
- **Active - Quality pending**: Approved but no quality feedback yet
- **Active - High Quality**: Little to no negative feedback (green)
- **Active - Medium Quality**: Some negative feedback (yellow)
- **Active - Low Quality**: Multiple negative feedback (red)
- **Paused**: Paused due to negative feedback or low engagement
- **Disabled**: Disabled due to recurring negative feedback
- **Appeal Requested**: Appeal has been requested

### Template Approval Process

1. **Create Template** - Via API or WhatsApp Manager
2. **Submit for Approval** - Include sample values for variables
3. **Review Period** - Up to 24 hours
4. **Notification** - Email, WhatsApp Manager, and webhook
5. **Status Update** - Approved, rejected, or needs changes

### Common Rejection Reasons

#### Parameter Formatting Issues
- Missing or mismatched curly braces (must be `{{1}}`)
- Special characters in parameters (`#`, `$`, `%`)
- Non-sequential parameters (`{{1}}`, `{{2}}`, `{{4}}` missing `{{3}}`)
- Too many variables relative to message length
- Template cannot start or end with a parameter

#### Content Violations
- Violates WhatsApp Commerce Policy
- Requests sensitive identifiers (full payment card numbers, SSN, etc.)
- Contains abusive or threatening content
- Violates WhatsApp Business Policy

#### Character Limits
- Body component has different limits based on format
- Emoji limits may apply
- Exceeds maximum character count

#### Duplication
- Duplicate of existing template (same body and footer wording)
- Note: Duplication check doesn't apply to AUTHENTICATION templates

### Template Pacing

**Starting April 30, 2024**, template pacing applies to both marketing and utility templates.

**What is Template Pacing?**
- Mechanism that allows time for customer feedback
- Identifies and pauses templates with poor feedback early
- Gives you time to adjust before sending to too many customers

**How It Works:**
1. Messages sent normally until threshold reached
2. Subsequent messages held for quality assessment
3. If good quality signal → messages released and scaled
4. If bad quality signal → messages dropped, template paused

**Utility Template Pacing:**
- Only applies if you've had a utility template paused
- New templates subject to pacing for 7 days after pause

**API Behavior:**
- Response includes `message_status` property:
  - `accepted` - Message processed
  - `held_for_quality_assessment` - Message held
- Held messages released if quality improves
- Held messages dropped if quality degrades (error code 132015 or 2061)

### Template Quality Rating

Every template has a quality rating based on:
- Usage patterns
- Customer feedback
- Engagement metrics

**Quality Levels:**
- **Quality pending** (green) - Newly approved
- **High quality** (green) - Little to no negative feedback
- **Medium quality** (yellow) - Some negative feedback
- **Low quality** (red) - Multiple negative feedback

**Quality Factors:**
- User blocks
- User reports
- Message mutes
- Message archives
- Read rates
- Engagement rates

### Template Pausing

**Automatic Pausing:**
If a template reaches **Active - Low quality**, it will automatically pause:

- **1st Instance**: Paused for 3 hours
- **2nd Instance**: Paused for 6 hours
- **3rd Instance**: Disabled permanently

**Pause Notifications:**
- WhatsApp Manager notification
- Email to Business Manager admins
- Webhook notification (if subscribed)

**Unpausing:**
- Templates unpause automatically after pause duration
- Can manually unpause via API: `POST /{template_id}/unpause`
- Can manually unpause via WhatsApp Manager
- Templates paused during pacing must be manually unpaused

**Impact:**
- Paused templates cannot be sent
- No charges for attempting to send paused templates
- Doesn't count against messaging limits
- API will reject attempts

### Template Editing

**When Can You Edit:**
- Draft templates
- Rejected templates
- Paused templates

**Editing Process:**
1. Edit template content
2. Resubmit for approval
3. Status changes to "In Review"
4. Cannot send until re-approved

**Note:** Editing a template resets its quality rating.

### Template Appeals

If your template is rejected, you can file an appeal:

**Requirements:**
- Must include sample values
- Edit template content if needed
- Resubmit for review

**Appeal Process:**
1. Go to WhatsApp Manager → Message templates
2. Find rejected template
3. Edit contents
4. Add sample values
5. Click Submit
6. Review decision within 24 hours

### Monitoring Template Status

**Subscribe to Webhooks:**
- `message_template_status_update` - Status changes
- `message_template_quality_update` - Quality rating changes
- `message_template_components_update` - Component changes

**Check Status:**
- WhatsApp Manager → Overview → Message templates
- API: `GET /{WABA_ID}/message_templates`

---

## Sending Messages

### Message Types

#### 1. Template Messages (Outbound)

Use for messages outside the 24-hour window:

```javascript
POST https://graph.facebook.com/v18.0/{PHONE_NUMBER_ID}/messages

{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "1234567890",
  "type": "template",
  "template": {
    "name": "hello_world",
    "language": {
      "code": "en"
    },
    "components": [
      {
        "type": "body",
        "parameters": [
          {
            "type": "text",
            "text": "John"
          },
          {
            "type": "text",
            "text": "ORD-12345"
          }
        ]
      }
    ]
  }
}
```

#### 2. Text Messages (24-Hour Window)

Use for replies within 24 hours of user's last message:

```javascript
POST https://graph.facebook.com/v18.0/{PHONE_NUMBER_ID}/messages

{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "1234567890",
  "type": "text",
  "text": {
    "preview_url": false,
    "body": "Hello! How can I help you?"
  }
}
```

#### 3. Media Messages

**Image:**
```javascript
{
  "type": "image",
  "image": {
    "link": "https://example.com/image.jpg"
  }
}
```

**Document:**
```javascript
{
  "type": "document",
  "document": {
    "link": "https://example.com/file.pdf",
    "filename": "invoice.pdf"
  }
}
```

**Video:**
```javascript
{
  "type": "video",
  "video": {
    "link": "https://example.com/video.mp4"
  }
}
```

**Audio:**
```javascript
{
  "type": "audio",
  "audio": {
    "link": "https://example.com/audio.mp3"
  }
}
```

### Phone Number Format

**Supported Formats:**
- Plus signs (`+`), hyphens (`-`), parentheses `(`,`)`, and spaces are supported
- **Highly recommended**: Include both plus sign and country calling code
- If plus sign omitted, your business phone number's country code is prepended (can cause misdelivery)

**Examples:**
| Number in Request | Number Delivered To | Outcome |
|-------------------|---------------------|---------|
| `+16315551234` | `+16315551234` | ✅ Correct |
| `+1 (631) 555-1234` | `+16315551234` | ✅ Correct |
| `(631) 555-1234` | `+916315551234` | ❌ Wrong (if business in India) |
| `1 (631) 555-1234` | `+9116315551234` | ❌ Wrong (if business in India) |

**Note:** For Brazil and Mexico, extra added prefix may be modified by Cloud API (standard behavior).

### Response Format

**Success Response:**
```json
{
  "messaging_product": "whatsapp",
  "contacts": [
    {
      "input": "1234567890",
      "wa_id": "1234567890"
    }
  ],
  "messages": [
    {
      "id": "wamid.xxx",
      "message_status": "accepted" // or "held_for_quality_assessment" for templates
    }
  ]
}
```

**Response Fields:**
- `id` - WhatsApp Message ID (appears in webhooks)
- `message_status` - Only for template messages (indicates pacing status)
- `group_id` - Only included if messaging a group

**Note:** Response only indicates API accepted your request, not successful delivery. Delivery status comes via webhooks.

### Media Caching

**Caching Behavior:**
- If using `link` (not `id`), WhatsApp Cloud API caches media for **10 minutes**
- Cached asset reused if same link used in subsequent requests within 10 minutes

**Bypass Cache:**
- Append random query string to asset link
- Example: `https://example.com/image.jpg?abc123`
- Treated as new asset, fetched and cached for 10 minutes

### Delivery Sequence

**Important:** When sending multiple messages, delivery order is **not guaranteed** to match API request order.

**Solution:** Wait for `delivered` status webhook before sending next message in sequence.

### Message Time-To-Live (TTL)

**Default TTL:**
- All messages except authentication templates: **30 days**
- Authentication templates: **10 minutes**

**Custom TTL:**
- Can customize for authentication and utility templates
- Can customize for marketing templates sent via MM Lite API
- See Time-to-live documentation

**When TTL Exceeded:**
- Messages are dropped
- If no `delivered` status received before TTL, assume message was dropped
- Failed messages may have minor delay before webhook

---

## Message Types (Complete)

### 1. Text Messages

Simple text with optional link preview.

**Request:**
```javascript
{
  "type": "text",
  "text": {
    "preview_url": true, // Enable link preview
    "body": "Hello! Here's a link: https://example.com"
  }
}
```

**Features:**
- Plain text messages
- Link preview support
- Maximum 4096 characters

### 2. Image Messages

Send images with optional caption.

**Request:**
```javascript
{
  "type": "image",
  "image": {
    "link": "https://example.com/image.jpg",
    "caption": "Optional caption text"
  }
}
```

**Or using uploaded media ID:**
```javascript
{
  "type": "image",
  "image": {
    "id": "MEDIA_ID_FROM_UPLOAD"
  }
}
```

**Supported Formats:** JPG, PNG
**Max Size:** 5 MB

### 3. Video Messages

Send videos with optional caption.

**Request:**
```javascript
{
  "type": "video",
  "video": {
    "link": "https://example.com/video.mp4",
    "caption": "Optional caption"
  }
}
```

**Supported Formats:** MP4, 3GP
**Max Size:** 16 MB

### 4. Audio Messages

Send audio files.

**Request:**
```javascript
{
  "type": "audio",
  "audio": {
    "link": "https://example.com/audio.mp3"
  }
}
```

**Supported Formats:** AAC, AMR, MP3, MP4, OGG
**Max Size:** 16 MB

### 5. Document Messages

Send documents (PDFs, Word, etc.).

**Request:**
```javascript
{
  "type": "document",
  "document": {
    "link": "https://example.com/file.pdf",
    "filename": "invoice.pdf",
    "caption": "Optional caption"
  }
}
```

**Supported Formats:** PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX
**Max Size:** 100 MB

### 6. Location Messages

Send location coordinates.

**Request:**
```javascript
{
  "type": "location",
  "location": {
    "latitude": 37.484748,
    "longitude": -122.147337,
    "name": "Location Name",
    "address": "Street Address"
  }
}
```

### 7. Contacts Messages

Send contact information (vCard format).

**Request:**
```javascript
{
  "type": "contacts",
  "contacts": [
    {
      "name": {
        "formatted_name": "John Doe",
        "first_name": "John",
        "last_name": "Doe"
      },
      "phones": [
        {
          "phone": "+1234567890",
          "type": "CELL"
        }
      ],
      "emails": [
        {
          "email": "john@example.com",
          "type": "WORK"
        }
      ],
      "addresses": [
        {
          "street": "123 Main St",
          "city": "City",
          "state": "State",
          "zip": "12345",
          "country": "Country",
          "type": "WORK"
        }
      ]
    }
  ]
}
```

### 8. Sticker Messages

Send animated or static stickers.

**Request:**
```javascript
{
  "type": "sticker",
  "sticker": {
    "link": "https://example.com/sticker.webp"
  }
}
```

**Supported Formats:** WebP
**Max Size:** 100 KB (static), 500 KB (animated)

### 9. Reaction Messages

React to a previous message with emoji.

**Request:**
```javascript
{
  "type": "reaction",
  "reaction": {
    "message_id": "wamid.xxx", // ID of message to react to
    "emoji": "👍" // Single emoji
  }
}
```

**To remove reaction:**
```javascript
{
  "type": "reaction",
  "reaction": {
    "message_id": "wamid.xxx",
    "emoji": "" // Empty string removes reaction
  }
}
```

### 10. Interactive Messages

#### Reply Buttons (Quick Replies)

Send up to 3 predefined reply buttons.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "button",
    "body": {
      "text": "Choose an option:"
    },
    "action": {
      "buttons": [
        {
          "type": "reply",
          "reply": {
            "id": "btn_1",
            "title": "Option 1"
          }
        },
        {
          "type": "reply",
          "reply": {
            "id": "btn_2",
            "title": "Option 2"
          }
        }
      ]
    }
  }
}
```

**Limits:**
- Maximum 3 buttons
- Button text: 20 characters
- Button ID: 256 characters

#### List Messages

Present a list of options.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "list",
    "body": {
      "text": "Select an option:"
    },
    "action": {
      "button": "View Options",
      "sections": [
        {
          "title": "Section 1",
          "rows": [
            {
              "id": "row_1",
              "title": "Option 1",
              "description": "Description 1"
            },
            {
              "id": "row_2",
              "title": "Option 2",
              "description": "Description 2"
            }
          ]
        }
      ]
    }
  }
}
```

**Limits:**
- Maximum 10 sections
- Maximum 10 rows per section
- Button text: 20 characters
- Row title: 24 characters
- Row description: 72 characters

#### URL Button

Button that opens a URL.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "button",
    "body": {
      "text": "Click the button below:"
    },
    "action": {
      "buttons": [
        {
          "type": "url",
          "url": {
            "url": "https://example.com",
            "title": "Visit Website"
          }
        }
      ]
    }
  }
}
```

#### Phone Number Button

Button that initiates a call.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "button",
    "action": {
      "buttons": [
        {
          "type": "phone_number",
          "phone_number": {
            "phone_number": "+1234567890",
            "title": "Call Us"
          }
        }
      ]
    }
  }
}
```

#### Copy Code Button

Button that copies a code to clipboard.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "button",
    "action": {
      "buttons": [
        {
          "type": "copy_code",
          "copy_code": {
            "title": "Copy Code",
            "example": "ABC123"
          }
        }
      ]
    }
  }
}
```

### 11. Address Messages

Request a delivery address from users.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "address_message",
    "body": {
      "text": "Please provide your delivery address:"
    },
    "action": {
      "name": "address_message_action",
      "parameters": {
        "country_iso": "US" // Optional, ISO 3166-1 alpha-2 code
      }
    }
  }
}
```

### 12. Location Request Messages

Request user's location.

**Request:**
```javascript
{
  "type": "interactive",
  "interactive": {
    "type": "location_request_message",
    "body": {
      "text": "Please share your location:"
    },
    "action": {
      "name": "send_location"
    }
  }
}
```

### 13. Interactive Flow Messages

Structured messages for complex interactions (booking, forms, etc.).

**Note:** See WhatsApp Flows documentation for complete details.

**Use Cases:**
- Book appointments
- Browse products
- Collect feedback
- Get sales leads
- Forms and surveys

### 14. Template Messages

Pre-approved messages for outbound communication.

**Request:**
```javascript
{
  "type": "template",
  "template": {
    "name": "template_name",
    "language": { "code": "en" },
    "components": [
      {
        "type": "body",
        "parameters": [
          { "type": "text", "text": "Value1" }
        ]
      }
    ]
  }
}
```

**Features:**
- Only message type that can be sent outside 24-hour window
- Must be approved before use
- Supports variables for personalization

---

## Customer Service Windows

### Overview

A **24-hour customer service window** (also called "conversation window") starts whenever:
- A WhatsApp user messages you, OR
- A WhatsApp user calls you

### Window Behavior

**When Window is Open:**
- You can send **any type of message** to the user
- Text, media, interactive, etc.
- No template required

**When Window is Closed:**
- You can **only send template messages**
- All other message types are rejected
- Template must be approved

### Window Refresh

- Window refreshes each time user messages you
- Window refreshes when user calls you
- Window closes after 24 hours of inactivity

### Known Issue

In rare cases, you may receive a message from a user but be unable to respond within the customer service window. This is a known issue being addressed.

---

## Message Quality & Delivery

### Message Quality

Your message quality is based on how messages have been received by WhatsApp users over the **past 7 days**, weighted by recency.

**Quality Factors:**
- User blocks
- User reports
- Message mutes
- Message archives
- Reasons users provide when blocking

### Guidelines for High-Quality Messages

1. **Follow WhatsApp Business Messaging Policy**
2. **Only send to opted-in users**
3. **Make messages highly personalized and useful**
4. **Avoid open-ended welcome/introductory messages**
5. **Avoid sending too many messages per day**
6. **Optimize content and length**

### Quality Rating Display

Your business phone number's status, quality rating, and messaging limits are displayed in:
- **WhatsApp Manager** → Account tools → Phone numbers

**Note:** It's normal for high-traffic numbers to experience quality changes within short intervals (even minutes).

### Read Receipts

Mark messages as read to show two blue checkmarks.

**Request:**
```javascript
POST /{PHONE_NUMBER_ID}/messages
{
  "messaging_product": "whatsapp",
  "status": "read",
  "message_id": "wamid.xxx"
}
```

### Typing Indicators

Show typing indicator to let users know you're preparing a response.

**Request:**
```javascript
POST /{PHONE_NUMBER_ID}/messages
{
  "messaging_product": "whatsapp",
  "status": "read",
  "message_id": "wamid.xxx"
}
```

**Note:** Typing indicator automatically appears when you mark message as read.

### Contextual Replies

Reply to a specific message, quoting it in a contextual bubble.

**Request:**
```javascript
{
  "type": "text",
  "text": {
    "body": "Reply text"
  },
  "context": {
    "message_id": "wamid.xxx" // ID of message to reply to
  }
}
```

**Benefits:**
- Makes it clear which message you're responding to
- Better conversation flow
- Improved user experience

---

## Webhooks

### Webhook Verification

Meta sends a GET request to verify your webhook:

```
GET /webhook?hub.mode=subscribe&hub.challenge=CHALLENGE&hub.verify_token=YOUR_TOKEN
```

**Response:**
```
CHALLENGE
```

### Webhook Events

#### Message Received

```json
{
  "entry": [
    {
      "id": "WABA_ID",
      "changes": [
        {
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {
              "display_phone_number": "1234567890",
              "phone_number_id": "PHONE_NUMBER_ID"
            },
            "contacts": [
              {
                "profile": {
                  "name": "John Doe"
                },
                "wa_id": "1234567890"
              }
            ],
            "messages": [
              {
                "from": "1234567890",
                "id": "wamid.xxx",
                "timestamp": "1234567890",
                "text": {
                  "body": "Hello!"
                },
                "type": "text"
              }
            ]
          },
          "field": "messages"
        }
      ]
    }
  ],
  "object": "whatsapp_business_account"
}
```

#### Status Updates

```json
{
  "entry": [
    {
      "changes": [
        {
          "value": {
            "statuses": [
              {
                "id": "wamid.xxx",
                "status": "delivered",
                "timestamp": "1234567890",
                "recipient_id": "1234567890"
              }
            ]
          },
          "field": "messages"
        }
      ]
    }
  ]
}
```

**Status Values:**
- `sent` - Message sent to WhatsApp servers
- `delivered` - Delivered to recipient's device
- `read` - Recipient opened the message
- `failed` - Delivery failed

#### Template Status Update

```json
{
  "entry": [
    {
      "changes": [
        {
          "value": {
            "event": "APPROVED",
            "message_template_id": "123456",
            "message_template_name": "hello_world",
            "message_template_language": "en"
          },
          "field": "message_template_status_update"
        }
      ]
    }
  ]
}
```

### Webhook Security

Always verify webhook signature:

```javascript
const crypto = require('crypto');

function verifySignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return signature === `sha256=${expectedSignature}`;
}
```

---

## Phone Numbers

Business phone numbers, real or virtual, are used for sending and receiving WhatsApp messages.

### Getting Phone Numbers

```javascript
GET https://graph.facebook.com/v18.0/{WABA_ID}/phone_numbers
```

### Phone Number Properties

- **Display Phone Number**: The number users see
- **Verified Name**: Business name (if verified)
- **Quality Rating**: Phone number quality score (GREEN, YELLOW, RED)
- **Status**: Active, pending, etc.
- **Platform Type**: CLOUD_API or ON_PREMISES
- **Throughput Level**: STANDARD or HIGH
- **Code Verification Status**: VERIFIED, UNVERIFIED
- **Webhook Configuration**: Webhook URL and status

### Phone Number Quality Rating

**GREEN:**
- High quality
- Best messaging limits
- Recommended for production

**YELLOW:**
- Medium quality
- Reduced messaging limits
- May need improvement

**RED:**
- Low quality
- Severely limited
- May be restricted

### Adding a Phone Number

1. **Add Phone Number in Business Manager**
   - Go to WhatsApp Manager
   - Navigate to Phone Numbers
   - Click "Add Phone Number"

2. **Verify Phone Number**
   - Choose verification method (SMS or voice call)
   - Enter verification code
   - Phone number verified

3. **Complete Business Verification**
   - Submit business documents
   - Wait for Meta review
   - Business verification approved

4. **Phone Number Becomes Active**
   - Can start sending messages
   - Full functionality enabled

### Two-Step Verification

For added security, enable two-step verification:

1. Go to Phone Number settings
2. Enable two-step verification
3. Set up PIN
4. Required for certain operations

### Phone Number Request Codes

When transferring phone number ownership, you may need to request a code:

```javascript
POST /v18.0/{PHONE_NUMBER_ID}/request_code
{
  "code_method": "SMS",
  "language": "en"
}
```

### Phone Number Status

- **CONNECTED**: Active and ready
- **PENDING**: Awaiting verification
- **DISCONNECTED**: Not connected
- **MIGRATING**: Being migrated
- **RATE_LIMITED**: Temporarily limited

---

## Rate Limits

### Message Rate Limits

- **Default**: 1,000 conversations per day
- **Tier 1**: 10,000 conversations per day
- **Tier 2**: 100,000 conversations per day
- **Tier 3**: Unlimited (with approval)

### API Rate Limits

- **Message Sending**: ~80 messages per second
- **Template Creation**: 1,000 templates per WABA
- **Phone Number Operations**: 100 requests per hour

### Best Practices

1. **Batch Processing**: Process messages in batches
2. **Rate Limiting**: Implement delays between sends
3. **Queue System**: Use message queues for reliability
4. **Error Handling**: Retry with exponential backoff

### Handling Rate Limits

When rate limited, you'll receive:

```json
{
  "error": {
    "message": "Rate limit hit",
    "type": "OAuthException",
    "code": 613,
    "error_subcode": 2446078
  }
}
```

**Response:**
- Wait before retrying
- Implement exponential backoff
- Monitor rate limit headers

---

## Pricing

### Conversation-Based Pricing

WhatsApp uses a **conversation-based pricing model**:

### Conversation Types

1. **Marketing Conversations**
   - Price: $0.02 - $0.08 per conversation
   - Initiated by business
   - Requires opt-in
   - Template required

2. **Utility Conversations**
   - Price: $0.01 - $0.03 per conversation
   - Transactional messages
   - Order updates, confirmations
   - Template required

3. **Authentication Conversations**
   - Price: $0.01 - $0.02 per conversation
   - OTP, verification codes
   - Template required

4. **Service Conversations**
   - Price: Free (first 1,000/month)
   - User-initiated
   - Within 24-hour window
   - No template needed

### Conversation Definition

A conversation starts when:
- Business sends first message (template), OR
- User sends first message (service)

A conversation ends after:
- 24 hours of inactivity

### Pricing by Country

Prices vary by country. Check [Meta's pricing page](https://developers.facebook.com/docs/whatsapp/pricing) for details.

### Free Tier

- 1,000 service conversations per month (free)
- Test numbers available for development
- Sandbox environment for testing

---

## Error Handling & Codes

### Common Error Codes

#### General Errors

| Code | Description | Solution |
|------|-------------|----------|
| 100 | Invalid parameter | Check request parameters |
| 190 | Access token expired | Refresh token |
| 613 | Rate limit exceeded | Wait and retry with exponential backoff |

#### Message Errors

| Code | Description | Solution |
|------|-------------|----------|
| 131026 | Too many messages | Rate limit exceeded, wait and retry |
| 131047 | Message undeliverable | Verify phone number format and validity |
| 131051 | Template not found | Verify template name and language |
| 131052 | Template not approved | Wait for template approval |
| 131056 | Pair rate limit exceeded | Wait 6 seconds between messages to same user |
| 132015 | Template paused (pacing) | Template held for quality assessment |
| 132000 | Message failed | Check error details, verify recipient |

#### Template Errors

| Code | Description | Solution |
|------|-------------|----------|
| 2388293 | Too many variables | Decrease variables or increase message length |
| 2388299 | Dangling parameters | Template cannot start/end with parameter |

#### Throttling Errors

| Code | Description | Solution |
|------|-------------|----------|
| 131056 | Pair rate limit | Wait 6 seconds between messages to same user |
| 131031 | Rate limit hit | Wait before retrying, implement backoff |

### Error Response Format

```json
{
  "error": {
    "message": "Error description",
    "type": "OAuthException",
    "code": 100,
    "error_subcode": 131047,
    "fbtrace_id": "xxx"
  }
}
```

### Error Categories

**Authentication Errors:**
- Invalid access token
- Expired token
- Insufficient permissions

**Validation Errors:**
- Invalid parameters
- Missing required fields
- Invalid format

**Rate Limiting Errors:**
- API rate limit exceeded
- Message rate limit exceeded
- Pair rate limit exceeded

**Business Logic Errors:**
- Template not found
- Template not approved
- Phone number invalid
- User opted out

### Best Practices

1. **Always check response status**
2. **Log errors with context** (request ID, user ID, timestamp)
3. **Implement retry logic** with exponential backoff
4. **Handle rate limits gracefully** (wait and retry)
5. **Monitor error rates** and alert on spikes
6. **Handle specific error codes** appropriately
7. **Provide user-friendly error messages**

### Retry Strategy

**For Transient Errors:**
```javascript
// Exponential backoff
const delays = [1000, 2000, 4000, 8000]; // milliseconds
let attempt = 0;

while (attempt < delays.length) {
  try {
    await sendMessage();
    break; // Success
  } catch (error) {
    if (error.code === 613 || error.code === 131056) {
      await sleep(delays[attempt]);
      attempt++;
    } else {
      throw error; // Non-retryable error
    }
  }
}
```

---

## Migration & Support

### Migrating from On-Premises API

**Migration Steps:**
1. Review Cloud API documentation
2. Update API endpoints
3. Update authentication
4. Test in sandbox
5. Migrate phone numbers
6. Update webhooks
7. Go live

**Key Differences:**
- Different API endpoints
- Different authentication
- Different webhook format
- Cloud-hosted (no self-hosting)

### Support Resources

**Official Support:**
- **API Status Page** - Check API health
- **Health Status** - Monitor service status
- **Support Documentation** - Troubleshooting guides

**Community:**
- Developer forums
- GitHub discussions
- Community groups

**Testing:**
- **Load Testing** - Test your implementation
- **Experiments** - Try new features
- **Sandbox** - Test environment

### Troubleshooting

**Common Issues:**
1. **Messages not delivering** - Check phone number, template status, rate limits
2. **Webhooks not received** - Check subscription, endpoint accessibility, app mode
3. **Template rejected** - Review rejection reason, fix issues, resubmit
4. **Authentication errors** - Verify token, check permissions, refresh if expired

**Debugging Steps:**
1. Check API response for error codes
2. Review webhook payloads
3. Check WhatsApp Manager for status
4. Review logs for patterns
5. Test with API Playground

---

## Best Practices

### Message Sending

1. **Use Templates for Outbound**
   - Required for messages outside 24-hour window
   - Pre-approved content
   - Better deliverability

2. **Personalize Messages**
   - Use template variables
   - Include recipient name
   - Make messages relevant

3. **Respect Opt-Outs**
   - Handle STOP keyword
   - Maintain opt-out list
   - Don't send to opted-out users

4. **Monitor Delivery**
   - Track message status
   - Handle failures
   - Retry failed messages

### Template Design

1. **Keep It Short**
   - Concise messages perform better
   - Clear call-to-action
   - Easy to read

2. **Use Variables Wisely**
   - Personalize where possible
   - Provide good examples
   - Test variable replacement

3. **Include Footer**
   - Opt-out instructions
   - Business information
   - Help text

### Security

1. **Protect Access Tokens**
   - Store securely
   - Rotate regularly
   - Use environment variables

2. **Verify Webhooks**
   - Always verify signatures
   - Use HTTPS
   - Validate payloads

3. **Handle User Data**
   - Follow GDPR/privacy laws
   - Encrypt sensitive data
   - Implement consent management

### Performance

1. **Use Message Queues**
   - Process asynchronously
   - Handle retries
   - Scale horizontally

2. **Batch Operations**
   - Group similar operations
   - Reduce API calls
   - Improve efficiency

3. **Cache Templates**
   - Store approved templates
   - Reduce API calls
   - Faster lookups

---

## API Reference

### Base URL

```
https://graph.facebook.com/v18.0
```

### Endpoints

#### Messages

**Send Message**
```
POST /{PHONE_NUMBER_ID}/messages
```

**Get Message Status**
```
GET /{MESSAGE_ID}
```

#### Templates

**Create Template**
```
POST /{WABA_ID}/message_templates
```

**Get Templates**
```
GET /{WABA_ID}/message_templates
```

**Delete Template**
```
DELETE /{WABA_ID}/message_templates?name={TEMPLATE_NAME}
```

#### Phone Numbers

**Get Phone Numbers**
```
GET /{WABA_ID}/phone_numbers
```

**Get Phone Number Details**
```
GET /{PHONE_NUMBER_ID}
```

#### Business Management

**Get WABA Details**
```
GET /{WABA_ID}
```

**Get Business Profile**
```
GET /{PHONE_NUMBER_ID}/whatsapp_business_profile
```

### Request Headers

```
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json
```

### Response Format

**Success:**
```json
{
  "messaging_product": "whatsapp",
  "contacts": [...],
  "messages": [...]
}
```

**Error:**
```json
{
  "error": {
    "message": "...",
    "type": "...",
    "code": 100
  }
}
```

---

## Additional Resources

### Official Documentation

- **Main Docs**: https://developers.facebook.com/docs/whatsapp
- **API Reference**: https://developers.facebook.com/docs/whatsapp/cloud-api
- **Pricing**: https://developers.facebook.com/docs/whatsapp/pricing
- **Webhooks**: https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks

### Support

- **Developer Community**: https://developers.facebook.com/community
- **Business Help Center**: https://www.facebook.com/business/help
- **WhatsApp Help**: https://faq.whatsapp.com

### Tools

- **Graph API Explorer**: https://developers.facebook.com/tools/explorer
- **Webhook Tester**: https://webhook.site
- **Postman Collection**: Available in Meta's documentation

---

## Business Management API

The WhatsApp Business Management API enables you to programmatically manage a WhatsApp Business Account (WABA) and its associated assets.

### Key Capabilities

#### Account Assets Management
- **Business Phone Numbers**: Add, remove, and manage phone numbers
- **Message Templates**: Create, modify, and delete templates
- **Assigned Users**: Manage users with access to the WABA
- **Subscribed Apps**: Manage apps connected to the WABA

#### Account Analytics
- **Messaging Analytics**: Number and type of messages sent/delivered
- **Pricing Analytics**: Granular pricing breakdowns for delivered messages
- **Template Analytics**: Sent/read/delivered template metrics, button clicks
- **Template Group Analytics**: Performance metrics for template groups

### Business Portfolios

A business portfolio allows organizations to bring all their Meta business assets together. On the WhatsApp Business Platform, a business portfolio mainly serves as a container for WhatsApp Business Accounts (WABA).

**Key Points:**
- You must have a business portfolio to use the platform
- Business portfolios can be verified
- Verification status factors into improved functionality (higher throughput, Official Business Account status)

### WhatsApp Business Accounts (WABA)

A WhatsApp Business Account represents your business, storing metadata and linking to:
- Phone numbers
- Templates
- Analytics
- Assigned users

**WABA Properties:**
- Account name
- Timezone
- Currency
- Message template namespace
- Quality rating

---

## Marketing Messages API

The Marketing Messages (MM) API for WhatsApp is a specialized API for sending optimized marketing messages.

### Key Features

- **Quality-based Delivery**: Up to 9% higher marketing message deliveries over Cloud API for high engagement content
- **Automated Creative Optimizations**: Automatic enhancements to marketing creative to increase message performance
- **Performance Benchmarks**: Comparison of read and click rates versus similar templates from businesses in your region
- **Conversion Metrics**: Measure marketing messages that lead users to perform app events such as:
  - 'Add to Cart'
  - 'Checkout Initiated'
  - 'Purchase'

### When to Use MM API

- Sending marketing/promotional messages
- Need higher delivery rates
- Want automatic optimizations
- Require conversion tracking

### Requirements

- Approved marketing templates
- User opt-in consent
- Business verification (recommended)

---

## Analytics

The Business Management API provides comprehensive analytics for your WhatsApp Business Account.

### Types of Analytics

#### 1. Messaging Analytics
Track the number and type of messages:
- Messages sent
- Messages delivered
- Messages read
- Messages failed
- By message type (text, image, template, etc.)

#### 2. Conversation Analytics
Track conversation metrics:
- Total conversations
- Conversation costs
- Conversation types (marketing, utility, authentication, service)
- Conversation start/end times

#### 3. Pricing Analytics
Granular pricing breakdowns:
- Cost per conversation type
- Cost by country
- Total spend
- Cost trends over time

#### 4. Template Analytics
Template performance metrics:
- Templates sent
- Templates delivered
- Templates read
- Button clicks
- Template quality scores

#### 5. Template Group Analytics
Performance metrics for template groups:
- Group-level statistics
- Comparison across templates
- Performance trends

### Analytics Parameters

- **Start Date**: Beginning of the time range
- **End Date**: End of the time range
- **Granularity**: Time intervals (HALF_HOURLY, HOURLY, DAY, etc.)
- **Phone Numbers**: Filter by specific phone numbers
- **Template IDs**: Filter by specific templates

### Lookback Window

- **Current**: Maximum 10 years
- **Starting December 1, 2025**: Maximum 1 year for messaging, conversation, and pricing analytics

### Example Request

```javascript
GET /v18.0/{WABA_ID}/analytics?start={START_DATE}&end={END_DATE}&granularity=DAY
```

---

## QR Codes & Message Links

### QR Codes

QR codes allow users to start conversations with your business by scanning a code.

**Features:**
- Generate QR codes for your phone number
- Customize QR code appearance
- Track QR code scans
- Pre-filled message support

**Use Cases:**
- Print materials (flyers, posters)
- Website integration
- Physical locations
- Marketing campaigns

### Message Links

Message links (deep links) allow users to start conversations via URL.

**Format:**
```
https://wa.me/{PHONE_NUMBER}?text={MESSAGE}
```

**Features:**
- Pre-filled message text
- Works on web and mobile
- Can be shared anywhere
- Trackable via UTM parameters

**Example:**
```
https://wa.me/1234567890?text=Hello%20I%20need%20help
```

### Generating QR Codes

```javascript
GET /v18.0/{PHONE_NUMBER_ID}/message_qr
```

**Response:**
```json
{
  "qr_image": "data:image/png;base64,...",
  "prefilled_message": "Hello!"
}
```

---

## Display Names & Business Profiles

### Display Names

Display names are the names users see when they receive messages from your business.

**Requirements:**
- Must represent your business accurately
- Cannot be misleading
- Subject to verification
- Can earn "Verified" badge

**Display Name Status:**
- **PENDING**: Under review
- **APPROVED**: Approved and active
- **REJECTED**: Rejected (check reason)
- **LIMITED**: Limited functionality

### Business Profiles

Business profiles contain information about your business that users can view.

**Profile Information:**
- Business name
- Business description
- Business address
- Business website
- Business email
- Business category
- Business hours
- Profile picture

### Official Business Accounts

### Overview

Official Business Accounts (OBA) are verified businesses with enhanced features and a green checkmark badge.

### Benefits

- **Green Checkmark Badge** - Verified business indicator
- **Higher Messaging Limits** - Increased capacity
- **Priority Support** - Faster response times
- **Enhanced Features** - Access to advanced capabilities
- **Improved Trust** - Higher user confidence
- **Better Deliverability** - Improved message delivery rates

### Requirements

1. **Business Verification**
   - Complete Meta Business verification
   - Submit business documents
   - Verify business identity

2. **High Quality Rating**
   - Maintain GREEN quality rating
   - Low negative feedback
   - High engagement rates

3. **Compliance**
   - Follow WhatsApp Business Policy
   - Follow WhatsApp Commerce Policy
   - No policy violations

4. **Active Business Presence**
   - Regular messaging activity
   - Active customer engagement
   - Established business presence

### Application Process

1. Meet eligibility requirements
2. Apply through WhatsApp Manager
3. Meta reviews application
4. Approval notification
5. OBA status activated

### Maintaining OBA Status

- Continue following policies
- Maintain high quality rating
- Avoid policy violations
- Keep business information updated

**Note:** OBA status can be revoked for policy violations or quality issues.

### Updating Business Profile

```javascript
POST /v18.0/{PHONE_NUMBER_ID}/whatsapp_business_profile
{
  "about": "Business description",
  "address": "Business address",
  "email": "business@example.com",
  "website": ["https://example.com"],
  "vertical": "RETAIL",
  "profile_picture_url": "https://example.com/logo.png"
}
```

---

## Messaging Limits

### Overview

WhatsApp applies several messaging limits to ensure quality and prevent abuse:

1. **Test Message Rate Limit** - For unverified WABAs
2. **Quality Rating Limits** - For verified WABAs (based on GREEN, YELLOW, RED)
3. **Capacity Rate Limit** - Per business phone number
4. **Business Phone Rate Limit** - Per phone number

### Capacity Limits

**Default:**
- 1,000 conversations per day per phone number

**Tier 1:**
- 10,000 conversations per day

**Tier 2:**
- 100,000 conversations per day

**Tier 3:**
- Unlimited (requires approval)

### Quality-Based Limits

**GREEN Quality:**
- Highest limits
- Best messaging capacity

**YELLOW Quality:**
- Reduced limits
- May need improvement

**RED Quality:**
- Severely limited
- May be restricted

### Per-User Marketing Limits

Marketing templates have per-user limits:
- Limits based on user engagement
- Prevents message fatigue
- Improves user experience

### Upcoming Changes

Messaging limits are subject to change. Check official documentation for latest updates.

---

## Rate Limits & Throughput

### Throughput

Throughput refers to the number of messages you can send per second.

**Default Throughput:**
- **80 messages per second (mps)** per registered business phone number

**Higher Throughput:**
- Up to **1,000 mps** available through automatic upgrade (at no cost)
- Based on account quality and usage patterns

**WhatsApp Business App Compatibility:**
- Coexistence numbers have fixed throughput of **20 mps**

### API Rate Limits

#### Business Management API

**Default Limits:**
- 200 requests per hour, per app, per WABA

**Active WABA Limits:**
- 5,000 requests per hour, per app, per active WABA
- Applies to WABAs with at least one registered phone number

**Affected Endpoints:**
- `GET /{WABA_ID}`
- `GET/POST/DELETE /{WABA_ID}/assigned_users`
- `GET /{WABA_ID}/phone_numbers`
- `GET/POST/DELETE /{WABA_ID}/message_templates`
- `GET/POST/DELETE /{WABA_ID}/subscribed_apps`

#### Credit Line API

- 5,000 requests per hour for credit line operations

### Message Rate Limits

#### Test Message Rate Limit
- For unverified WABAs
- Limited number of test messages per day

#### Quality Rating Limits
- For verified WABAs
- Based on phone number quality rating (GREEN, YELLOW, RED)
- Higher quality = higher limits

#### Capacity Rate Limit
- Per business phone number
- Default: 1,000 conversations per day
- Can be increased based on tier

#### Business Phone Rate Limit
- Per phone number
- Based on phone number status and quality

### Pair Rate Limits

**Important:** Business phone numbers can send **1 message every 6 seconds** to the same WhatsApp user.

**Details:**
- Equals **0.17 messages/second** per user
- About **10 messages per minute** per user
- About **600 messages per hour** per user

**Burst Messages:**
- You may send up to **45 messages in a 6-second burst**
- This "borrows" from your future quota
- After a burst, you must wait the equivalent time

**Example:**
- Burst of 20 messages = ~2-minute wait before sending more to that user

**Error Code:**
- Exceeding pair rate limit triggers **error code 131056**

**Retry Strategy:**
- If send fails, retry after 4^X seconds (X starts at 0, increases by 1 after each failure)

---

## Security & Encryption

### Signal Protocol Encryption

With the Cloud API, every WhatsApp message continues to be protected by **Signal protocol encryption** that secures messages before they leave the device.

**Key Points:**
- Messages are encrypted end-to-end
- Encryption happens before messages leave the device
- Messages with a WABA are securely delivered
- Business cannot read message content (only metadata)

### API Security

The Cloud API uses industry standard encryption techniques:

**In Transit:**
- All API requests use **HTTPS** (TLS encryption)
- Graph API operates over HTTPS
- Webhooks operate over HTTPS

**At Rest:**
- Data stored securely on Meta's infrastructure
- Industry standard encryption for stored data

### Access Control

**Authentication:**
- OAuth access tokens (not OAuth 2.0)
- Token-based authentication
- Token expiration and refresh

**Authorization:**
- Permissions restrict access to specific resources
- Role-based access control
- System user permissions

### Best Practices

1. **Protect Access Tokens**
   - Store securely (environment variables)
   - Never commit to version control
   - Rotate regularly

2. **Verify Webhooks**
   - Always verify webhook signatures
   - Use HTTPS for webhook URLs
   - Validate payloads

3. **Use HTTPS**
   - All API calls must use HTTPS
   - Webhook URLs must use HTTPS
   - No HTTP allowed

---

## Link Previews

### Overview

Link previews automatically generate rich previews for URLs in text messages.

### How It Works

When you send a text message with a URL and `preview_url: true`, WhatsApp automatically:
1. Fetches the URL
2. Extracts metadata (title, description, image)
3. Displays a rich preview card

### Enabling Link Previews

**Request:**
```javascript
{
  "type": "text",
  "text": {
    "preview_url": true, // Enable link preview
    "body": "Check this out: https://example.com"
  }
}
```

### Requirements

- URL must be publicly accessible
- URL must return valid HTML with meta tags
- Image should be at least 200x200px
- HTTPS recommended

### Meta Tags

For best previews, include these meta tags in your HTML:

```html
<meta property="og:title" content="Page Title">
<meta property="og:description" content="Page Description">
<meta property="og:image" content="https://example.com/image.jpg">
<meta property="og:url" content="https://example.com/page">
```

### Disabling Link Previews

Set `preview_url: false` to disable link previews for a specific message.

---

## Policy Enforcement

### Overview

WhatsApp enforces policies to maintain platform quality and user trust.

### Policy Types

1. **WhatsApp Business Policy**
   - General business messaging rules
   - User consent requirements
   - Content guidelines

2. **WhatsApp Commerce Policy**
   - Rules for selling products/services
   - Transaction requirements
   - Payment guidelines

### Enforcement Actions

**Warnings:**
- Policy violation warnings
- Quality degradation notices
- Template rejection notifications

**Restrictions:**
- Reduced messaging limits
- Template pausing
- Phone number restrictions

**Suspensions:**
- Account suspension
- Phone number suspension
- Template disabling

**Termination:**
- Account termination (severe violations)
- Permanent restrictions

### Violation Types

**Content Violations:**
- Prohibited content
- Misleading information
- Spam or unsolicited messages

**Behavior Violations:**
- Sending without opt-in
- Ignoring opt-out requests
- Excessive messaging

**Policy Violations:**
- Violating Business Policy
- Violating Commerce Policy
- Using unauthorized tools

### Appeals Process

If your account or template is restricted:
1. Review violation reason
2. Fix the issue
3. Submit appeal
4. Wait for review (up to 24 hours)

### Best Practices

1. **Read and understand policies**
2. **Obtain proper consent**
3. **Respect user preferences**
4. **Monitor quality metrics**
5. **Respond to violations promptly**

---

## Blocking Users

### Overview

Businesses can block users to prevent them from messaging your business.

### Blocking a User

**API Request:**
```javascript
POST /{PHONE_NUMBER_ID}/block
{
  "blocking": "block",
  "contacts": ["+1234567890"]
}
```

### Unblocking a User

**API Request:**
```javascript
POST /{PHONE_NUMBER_ID}/block
{
  "blocking": "unblock",
  "contacts": ["+1234567890"]
}
```

### Use Cases

- Prevent spam
- Block abusive users
- Manage unwanted contacts
- Control who can message you

### Blocked User Behavior

- Blocked users cannot send messages
- Blocked users cannot call
- Blocked users see messages as undelivered
- You can still send messages to blocked users (they won't receive them)

---

## Data Privacy & Security

### Data Privacy

**User Data Protection:**
- Follow GDPR and privacy laws
- Protect user information
- Implement consent management
- Provide data access/deletion

**Data Storage:**
- Choose storage option:
  - **Local Storage** - Store data on your servers
  - **No Storage** - Don't store user data

**Data Retention:**
- Implement data retention policies
- Delete data when no longer needed
- Honor user deletion requests

### Security Best Practices

1. **Encrypt sensitive data**
2. **Use HTTPS for all communications**
3. **Protect access tokens**
4. **Verify webhook signatures**
5. **Implement proper authentication**
6. **Monitor for security issues**
7. **Keep dependencies updated**

### Encryption

**End-to-End Encryption:**
- Messages encrypted with Signal protocol
- Business cannot read message content
- Only metadata accessible to business

**API Security:**
- HTTPS for all API calls
- TLS encryption in transit
- Industry standard encryption at rest

### Local Storage Requirements

If storing user data locally:
- Implement proper security measures
- Encrypt stored data
- Follow data protection regulations
- Implement access controls

### No Storage Option

If not storing user data:
- Process messages in real-time
- Don't persist user information
- Minimal data retention
- Simplified compliance

---

## User Opt-in & Compliance

### User Opt-in Requirements

You **must obtain user opt-in** before sending message templates.

**Opt-in Requirements:**
- Must clarify your business name
- Must clarify your intent
- Must be explicit and clear
- Must be obtained before sending

**Opt-in Methods:**
- Website form
- In-app consent
- SMS opt-in
- Physical form
- Verbal consent (recorded)

**Opt-in Best Practices:**
- Clear language
- Easy to understand
- Easy to opt-out
- Document consent

### WhatsApp Business Messaging Policy

All platform use must comply with WhatsApp's Business Messaging Policy.

**Key Requirements:**
- Obtain opt-in before sending
- Honor opt-out requests immediately
- Don't send spam
- Don't send prohibited content
- Respect user privacy

**Prohibited Content:**
- Spam or unsolicited messages
- Adult content
- Illegal products/services
- Deceptive content
- Misleading information

### Terms and Policies

**WhatsApp Business Terms:**
- All platform use must comply with terms
- Using unauthorized third-party tools is prohibited
- Business is responsible for compliance

**Data Protection:**
- Follow GDPR/privacy laws
- Protect user data
- Implement consent management
- Provide data access/deletion

### Opt-out Handling

**STOP Keyword:**
- Users can reply "STOP" to opt-out
- Must honor immediately
- Remove from all lists
- Don't send further messages

**Opt-out Methods:**
- STOP keyword
- Unsubscribe link
- Manual opt-out
- User request

---

## Test Resources

### Test WABA and Phone Number

When you get started with Cloud API, a **test WABA** and **test business phone number** are automatically created.

**Test Resources Features:**
- Relaxed messaging limits
- No payment method required
- Good for development and testing
- Can send template messages without approval

### Deleting Test Resources

You can delete your business portfolio and its test resources if:
- You are an admin on the business portfolio
- No other apps are associated with the business portfolio
- The business portfolio is not associated with any other WABAs
- The WABA is not associated with any other business phone numbers

**To Delete:**
1. Go to **App Dashboard → WhatsApp → Configuration**
2. Locate the **Test Account** section
3. Click the **Delete** button

### Testing Tools

**API Playground:**
- Available in "API Reference" section
- "Try it" button opens the playground
- Test endpoints directly

**Postman Collection:**
- Official Postman collection available
- Execute common API queries
- Test workflows

---

## Calling API

### Overview

WhatsApp Calling API enables businesses to make and receive voice and video calls with customers.

### Features

- **Business-initiated calls** - Make calls to customers
- **User-initiated calls** - Receive calls from customers
- **Video calling** - Support for video calls
- **Call permissions** - Obtain user consent for calls
- **SIP Integration** - Configure Session Initiation Protocol
- **Call button messages** - Deep links to initiate calls

### Use Cases

- Customer support calls
- Sales consultations
- Appointment confirmations
- Technical assistance
- Video consultations

### Getting Started

1. Configure call settings in App Dashboard
2. Obtain user call permissions
3. Set up SIP (if using SIP integration)
4. Start making/receiving calls

### Call Permissions

**Obtaining Permissions:**
- Users must grant permission before receiving calls
- Use call permission request templates
- Permission can be revoked by user

### Pricing

Calls are billed separately from messages. See Calling API pricing documentation.

---

## Groups API

### Overview

WhatsApp Groups API enables businesses to create, manage, and message WhatsApp group conversations.

### Features

- **Create groups** - Programmatically create groups
- **Manage participants** - Add/remove group members
- **Group messaging** - Send messages to groups
- **Group management** - Update group settings
- **Invite links** - Generate group invite links
- **Join requests** - Handle group join requests

### Use Cases

- Customer support groups
- Community management
- Team collaboration
- Event coordination
- Group announcements

### Group Limits

- Maximum group size: 1024 participants
- Business can be admin or participant
- Groups can be public or private

### Pricing

Group messages are billed per conversation. See Groups API pricing documentation.

---

## Payments API

### Payments API - India

Enable payments through WhatsApp in India using UPI.

**Features:**
- **UPI Intent** - Direct UPI payments
- **Payment Links** - Share payment links
- **Enhanced Payment Links** - Advanced payment options
- **Payment Gateway Integration** - Cashfree, Billdesk, CCAvenue
- **Order Details Templates** - Payment confirmation templates
- **Order Status Templates** - Payment status updates
- **Checkout Button Templates** - Payment initiation

**Supported Methods:**
- UPI
- Payment links
- Payment gateway integration

### Payments API - Brazil

Enable payments through WhatsApp in Brazil.

**Features:**
- **Pix** - Offsite Pix payments
- **Payment Links** - Share payment links
- **Boleto** - Boleto payment method
- **One-click Payments** - Quick payment option
- **Debit and Credit Cards** - Card payments
- **Order Details Templates** - Payment confirmation
- **Order Status Templates** - Payment status updates

**Supported Methods:**
- Pix
- Boleto
- Credit/Debit cards
- Payment links

### Payment Configuration

Configure payment settings via API:
- Set up payment gateways
- Configure payment methods
- Set up webhooks for payment events

---

## Catalogs & Commerce

### Overview

WhatsApp Catalogs allow businesses to sell products and services directly through WhatsApp.

### Features

- **Product Catalog** - Upload and manage product inventory
- **Share Products** - Send product messages to customers
- **Commerce Settings** - Configure commerce options
- **Product Messages** - Interactive product messages
- **Order Management** - Handle orders and payments

### Setting Up Catalogs

1. **Upload Inventory**
   - Add products via API or CSV
   - Include images, prices, descriptions
   - Set product categories

2. **Set Commerce Settings**
   - Configure business information
   - Set up payment methods
   - Enable commerce features

3. **Share Products**
   - Send product messages
   - Use product carousel templates
   - Link to product catalog

### Product Message Types

- **Single Product Messages** - One product per message
- **Multi-Product Messages** - Multiple products
- **Product Carousel** - Scrollable product list
- **Catalog Templates** - Pre-approved product templates

### Receiving Responses

Handle customer responses:
- Product inquiries
- Order requests
- Payment confirmations
- Order status updates

---

## Solution Providers

### Overview

Solution Providers are third-party companies that help businesses use WhatsApp Business Platform.

### Types of Solution Providers

1. **Tech Providers**
   - Provide technical infrastructure
   - Build WhatsApp integrations
   - Offer APIs and SDKs

2. **Solution Partners**
   - Provide complete solutions
   - Manage customer accounts
   - Offer managed services

3. **Measurement Partners**
   - Provide analytics and insights
   - Measure campaign performance
   - Offer reporting tools

### Becoming a Partner

**Tech Provider:**
- Complete App Review
- Get approved for permissions
- Build integrations
- Onboard customers

**Solution Partner:**
- Complete partner onboarding
- Get solution approval
- Use Embedded Signup
- Manage customer WABAs

### Multi-Partner Solutions

Enable multiple partners to work with the same WABA:
- Share WABAs among partners
- Migrate WABAs between partners
- Manage partner access

### Partner Features

- **Embedded Signup** - Onboard customers seamlessly
- **Credit Lines** - Share and manage credits
- **System Users** - Manage access
- **Webhook Management** - Configure webhooks per customer
- **Phone Number Management** - Register and manage numbers

---

## Embedded Signup

### Overview

Embedded Signup (ES) allows solution providers to onboard business customers directly into WhatsApp Business Platform.

### Features

- **Seamless Onboarding** - Customers sign up through your app
- **Custom Flows** - Customize the onboarding experience
- **Pre-filled Data** - Pre-populate forms
- **Pre-verified Numbers** - Use pre-verified phone numbers
- **Coexistence** - Support WhatsApp Business app users
- **Automatic Events** - Track onboarding events

### Implementation

**For Tech Providers:**
- Implement Embedded Signup API
- Customize onboarding flow
- Handle customer data
- Manage WABA creation

**For Solution Partners:**
- Use Embedded Signup for customer onboarding
- Manage customer accounts
- Provide support

### Versions

- **v4** - Latest version (recommended)
- **v3** - Previous version
- **v2** - Legacy version

### Customization Options

- **Custom Flows** - Fully customize onboarding
- **Pre-filling Screens** - Pre-populate data
- **Bypass Phone Screens** - Skip phone number entry
- **Website Optional** - Make website optional
- **App-only Install** - Install without website

---

## Ads That Click to WhatsApp (CTWA)

### Overview

Ads That Click to WhatsApp (CTWA) allows businesses to create Facebook and Instagram ads that direct users to start a WhatsApp conversation.

### Features

- **Click-to-Message Ads** - Direct users from ads to WhatsApp
- **Welcome Message Sequences** - Automated welcome messages for ad clickers
- **Conversion Tracking** - Track ad performance and conversions
- **Automatic Events** - Detect purchase/lead events from ad traffic

### Welcome Message Sequences

**Purpose:**
- Automatically greet users who click your ad
- Provide immediate value
- Guide users through initial conversation

**Setup:**
1. Create welcome message template
2. Configure sequence in Ads Manager
3. Set up automatic triggers
4. Monitor performance

**Best Practices:**
- Keep messages short and engaging
- Provide clear next steps
- Personalize when possible
- Test different sequences

### Conversion Tracking

Track conversions from CTWA ads:
- Message opens
- Message replies
- Purchases
- Lead generation
- Custom events

### Automatic Events API

Automatically detect and report events:
- Purchase events
- Lead events
- Custom conversion events

**Webhook:**
Subscribe to `automatic_events` webhook to receive event notifications.

---

## Business-Scoped User IDs

### Overview

Business-Scoped User IDs (BSUIDs) are unique identifiers for users within your business context.

### Purpose

- **Privacy Protection** - Don't expose user phone numbers
- **User Tracking** - Track users across sessions
- **Data Management** - Manage user data securely
- **Compliance** - Better data privacy compliance

### How It Works

1. User messages your business
2. WhatsApp assigns a BSUID
3. Use BSUID instead of phone number
4. BSUID remains consistent for the user

### Usage

**In API Requests:**
```javascript
{
  "to": "bsuid:USER_ID", // Use BSUID instead of phone number
  "type": "text",
  "text": { "body": "Hello!" }
}
```

**In Webhooks:**
```json
{
  "from": "bsuid:USER_ID",
  "wa_id": "PHONE_NUMBER" // Still available if needed
}
```

### Benefits

- Enhanced privacy
- Better user management
- Easier compliance
- Consistent user identification

---

## Conversational Components

### Overview

Conversational Components are pre-defined message elements that enhance user experience.

### Types

1. **Quick Replies** - Pre-defined response buttons
2. **List Messages** - Structured option lists
3. **Buttons** - Call-to-action buttons
4. **Media** - Images, videos, documents
5. **Location** - Location sharing

### Best Practices

- Use components to guide conversations
- Keep options clear and limited
- Make actions obvious
- Test component effectiveness

---

## Media Management

### Uploading Media

**Upload Media:**
```javascript
POST /{PHONE_NUMBER_ID}/media
Content-Type: multipart/form-data

{
  "messaging_product": "whatsapp",
  "file": <binary_data>,
  "type": "image" // image, video, audio, document
}
```

**Response:**
```json
{
  "id": "MEDIA_ID"
}
```

### Downloading Media

**Get Media URL:**
```javascript
GET /{MEDIA_ID}
```

**Download Media:**
```javascript
GET <media_url>
Authorization: Bearer ACCESS_TOKEN
```

### Media Limits

- **Images**: 5 MB (JPG, PNG)
- **Videos**: 16 MB (MP4, 3GP)
- **Audio**: 16 MB (AAC, AMR, MP3, MP4, OGG)
- **Documents**: 100 MB (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX)
- **Stickers**: 100 KB (static), 500 KB (animated)

### Media Caching

- Media cached for 10 minutes when using links
- Use media IDs for better performance
- Append query strings to bypass cache

---

## Message History

### Overview

Message History API allows you to retrieve message history for compliance and auditing.

### Use Cases

- Compliance requirements
- Audit trails
- Message recovery
- Analytics

### Retrieving History

**API Endpoint:**
```javascript
GET /{WABA_ID}/message_history
```

**Parameters:**
- `start_time` - Start timestamp
- `end_time` - End timestamp
- `limit` - Number of messages

**Response:**
```json
{
  "data": [
    {
      "message_id": "wamid.xxx",
      "timestamp": "1234567890",
      "from": "USER_ID",
      "to": "PHONE_NUMBER_ID",
      "type": "text",
      "body": "Message content"
    }
  ]
}
```

### Retention

- Message history retained per your configuration
- Check retention policies
- Export for compliance

---

## Tools & Integrations

### WhatsApp Manager

WhatsApp Manager is a web app for managing:
- WABAs
- Phone numbers
- Templates
- Analytics review

**Access:** https://business.facebook.com/wa/manage/home/

**Features:**
- Visual interface
- Template management
- Analytics dashboard
- Phone number management

### Third-Party SDKs

Some SDKs are available but are **not maintained or endorsed by Meta**:

**Examples:**
- **PyWa** (Python wrapper)
- Various community SDKs

**Note:** Use at your own risk. Always verify SDK functionality.

### Postman Collection

The official Postman collection lets you:
- Execute common API queries
- Test endpoints
- Import into Postman

**Access:** https://www.postman.com/meta/whatsapp-business-platform/

### Graph API Explorer

Meta's Graph API Explorer allows you to:
- Test API calls
- Explore endpoints
- View responses

**Access:** https://developers.facebook.com/tools/explorer

### Webhook Testing Tools

**Webhook.site:**
- Test webhook endpoints
- View incoming requests
- Debug webhook issues

**Access:** https://webhook.site

---

## Quick Reference

### Template Example

```json
{
  "name": "order_confirmation",
  "category": "UTILITY",
  "language": "en",
  "components": [
    {
      "type": "HEADER",
      "format": "TEXT",
      "text": "Order Confirmed"
    },
    {
      "type": "BODY",
      "text": "Hi {{1}}, your order #{{2}} has been confirmed. Estimated delivery: {{3}}."
    },
    {
      "type": "FOOTER",
      "text": "Thank you for your purchase!"
    }
  ]
}
```

### Send Template Message

```javascript
POST /v18.0/{PHONE_NUMBER_ID}/messages
{
  "messaging_product": "whatsapp",
  "to": "1234567890",
  "type": "template",
  "template": {
    "name": "order_confirmation",
    "language": { "code": "en" },
    "components": [
      {
        "type": "body",
        "parameters": [
          { "type": "text", "text": "John" },
          { "type": "text", "text": "ORD-12345" },
          { "type": "text", "text": "Tomorrow, 3-5 PM" }
        ]
      }
    ]
  }
}
```

### Webhook Verification

```javascript
// GET /webhook?hub.mode=subscribe&hub.challenge=CHALLENGE&hub.verify_token=TOKEN
if (mode === 'subscribe' && token === VERIFY_TOKEN) {
  res.send(challenge);
}
```

---

## Glossary

- **WABA**: WhatsApp Business Account
- **Phone Number ID**: Unique identifier for your WhatsApp Business phone number
- **Template**: Pre-approved message format for outbound messaging
- **Conversation**: 24-hour messaging window between business and user
- **Webhook**: HTTP callback for real-time notifications
- **Access Token**: Authentication credential for API requests
- **Graph API**: Meta's unified API for accessing platform data

---

**End of Documentation**

*This document is compiled from Meta's official WhatsApp Business API documentation and best practices. For the most up-to-date information, always refer to the official documentation at developers.facebook.com/docs/whatsapp*

---

**Print Settings Recommendation:**
- Page Size: A4 or Letter
- Margins: 1 inch (2.54 cm) all sides
- Font: 10-11pt for body text
- Headers: 12-14pt
- Include page numbers
- Print in color for better readability
