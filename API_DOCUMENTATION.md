# WhatsApp Injaaz API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-token>
```

---

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

---

## Contact Endpoints

### Get All Contacts
```http
GET /api/contacts?tag=<tagId>&search=<query>&page=1&limit=20
Authorization: Bearer <token>
```

### Create Contact
```http
POST /api/contacts
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "phoneNumber": "1234567890",
  "email": "john@example.com",
  "tags": ["tagId1", "tagId2"]
}
```

### Update Contact
```http
PUT /api/contacts/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "newemail@example.com",
  "tags": ["tagId1"],
  "isActive": true
}
```

### Delete Contact
```http
DELETE /api/contacts/:id
Authorization: Bearer <token>
```

### Add Tags to Contact
```http
POST /api/contacts/:id/tags
Authorization: Bearer <token>
Content-Type: application/json

{
  "tagIds": ["tagId1", "tagId2"]
}
```

### Remove Tags from Contact
```http
DELETE /api/contacts/:id/tags
Authorization: Bearer <token>
Content-Type: application/json

{
  "tagIds": ["tagId1"]
}
```

---

## Broadcast Endpoints

### Send Broadcast
```http
POST /api/broadcast/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Marketing Campaign 2024",
  "message": "Hello! Check out our new products...",
  "contactIds": ["contactId1", "contactId2"]
}
```

**OR send to tagged contacts:**
```json
{
  "name": "VIP Customers",
  "message": "Special offer for you!",
  "tagIds": ["tagId1", "tagId2"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Broadcast started",
  "data": {
    "broadcastId": "507f1f77bcf86cd799439011",
    "totalRecipients": 150,
    "status": "sending"
  }
}
```

### Get Broadcast History
```http
GET /api/broadcast/history?page=1&limit=20
Authorization: Bearer <token>
```

### Get Broadcast Details
```http
GET /api/broadcast/:id
Authorization: Bearer <token>
```

---

## Tag Endpoints

### Get All Tags
```http
GET /api/tags
Authorization: Bearer <token>
```

### Create Tag
```http
POST /api/tags
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "VIP",
  "description": "VIP customers",
  "color": "#FF5733"
}
```

### Update Tag
```http
PUT /api/tags/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "VIP Updated",
  "description": "Updated description",
  "color": "#33FF57"
}
```

### Delete Tag
```http
DELETE /api/tags/:id
Authorization: Bearer <token>
```

---

## Ticket Endpoints

### Get All Tickets
```http
GET /api/tickets?status=open&contactId=<id>&page=1&limit=20
Authorization: Bearer <token>
```

### Get Ticket
```http
GET /api/tickets/:id
Authorization: Bearer <token>
```

### Create Ticket
```http
POST /api/tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "contactId": "507f1f77bcf86cd799439011",
  "subject": "Product Issue",
  "description": "I'm having trouble with...",
  "priority": "high",
  "category": "Technical"
}
```

### Update Ticket
```http
PUT /api/tickets/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress",
  "priority": "urgent",
  "assignedTo": "userId",
  "category": "Support"
}
```

### Add Message to Ticket
```http
POST /api/tickets/:id/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "message": "We're looking into this issue...",
  "type": "outgoing"
}
```

---

## Chatbot Endpoints

### Webhook (WhatsApp → Your API)
```http
POST /api/chatbot/webhook
Content-Type: application/json

{
  // WhatsApp webhook payload
}
```

**Note:** This endpoint receives messages from WhatsApp and processes them through the chatbot.

### Get Tickets (via Chatbot)
```http
GET /api/chatbot/tickets
Authorization: Bearer <token>
```

### Update Ticket (via Chatbot)
```http
PUT /api/chatbot/tickets/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "resolved",
  "priority": "medium"
}
```

---

## Chatbot Commands

Users can interact with the chatbot via WhatsApp using these commands:

### Create Ticket
```
/create_ticket
```
The bot will guide you through creating a ticket interactively.

### Check Ticket Status
```
/check_ticket TKT-1234567890-1
```

### Help
```
/help
```
Shows available commands.

---

## Error Responses

All endpoints return errors in this format:
```json
{
  "success": false,
  "message": "Error description"
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

API requests are rate-limited to prevent abuse:
- **Window:** 15 minutes
- **Max Requests:** 100 per IP address

---

## Webhook Setup

To receive WhatsApp messages, configure your WhatsApp Business API webhook:

1. Set webhook URL: `https://your-domain.com/api/chatbot/webhook`
2. Set verify token in `.env`: `WEBHOOK_VERIFY_TOKEN=your-secret-token`
3. Subscribe to message events

---

## Example Workflows

### 1. Send Marketing Broadcast
1. Create tags: `POST /api/tags`
2. Tag contacts: `POST /api/contacts/:id/tags`
3. Send broadcast: `POST /api/broadcast/send` with `tagIds`

### 2. Customer Creates Ticket via Chatbot
1. Customer sends `/create_ticket` on WhatsApp
2. Bot guides through ticket creation
3. Ticket is created and customer receives confirmation
4. Admin can view and update ticket via API

### 3. Update Ticket and Notify Customer
1. Admin updates ticket: `PUT /api/tickets/:id`
2. System automatically notifies customer via WhatsApp
3. Customer can check status: `/check_ticket TKT-xxx`
