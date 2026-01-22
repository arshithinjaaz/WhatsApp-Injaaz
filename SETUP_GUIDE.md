# Setup Guide - WhatsApp Injaaz

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- WhatsApp Business API access OR Twilio account

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/whatsapp-injaaz

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# WhatsApp API Configuration
# Option 1: WhatsApp Business API
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_API_TOKEN=your-whatsapp-business-api-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_PROVIDER=whatsapp_business

# Option 2: Twilio WhatsApp
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
WHATSAPP_PROVIDER=twilio

# Webhook Configuration
WEBHOOK_VERIFY_TOKEN=your-webhook-verify-token

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Step 3: Set Up MongoDB

### Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The connection string should be: `mongodb://localhost:27017/whatsapp-injaaz`

### MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

## Step 4: Set Up WhatsApp Integration

### Option A: WhatsApp Business API

1. Create a Facebook Business account
2. Set up WhatsApp Business API
3. Get your:
   - API Token
   - Phone Number ID
4. Configure webhook:
   - URL: `https://your-domain.com/api/chatbot/webhook`
   - Verify Token: (use `WEBHOOK_VERIFY_TOKEN` from `.env`)
   - Subscribe to `messages` events

### Option B: Twilio WhatsApp

1. Create a Twilio account
2. Enable WhatsApp Sandbox or get approved number
3. Get your:
   - Account SID
   - Auth Token
   - WhatsApp number
4. Configure webhook URL in Twilio console

## Step 5: Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## Step 6: Create Your First User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

## Step 7: Test the API

### Login and Get Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### Create a Contact
```bash
curl -X POST http://localhost:3000/api/contacts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phoneNumber": "1234567890",
    "email": "john@example.com"
  }'
```

### Create a Tag
```bash
curl -X POST http://localhost:3000/api/tags \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "VIP",
    "description": "VIP customers",
    "color": "#FF5733"
  }'
```

## Testing the Chatbot

1. Send a WhatsApp message to your configured number
2. Try commands:
   - `/help` - Show available commands
   - `/create_ticket` - Create a new ticket
   - `/check_ticket TKT-xxx` - Check ticket status

## Production Deployment

### Security Checklist

- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Use HTTPS for webhook endpoints
- [ ] Implement proper webhook signature verification
- [ ] Set up proper MongoDB authentication
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging
- [ ] Use environment-specific configurations

### Recommended Hosting

- **Backend:** Heroku, AWS, DigitalOcean, Railway
- **Database:** MongoDB Atlas
- **Webhook:** Use ngrok for local testing, proper domain for production

### Environment Variables for Production

Make sure to set all environment variables in your hosting platform's environment configuration.

## Troubleshooting

### MongoDB Connection Issues
- Check if MongoDB is running
- Verify connection string format
- Check network/firewall settings

### WhatsApp API Issues
- Verify API tokens are correct
- Check phone number format (should be without +, spaces, etc.)
- Verify webhook configuration
- Check API rate limits

### Authentication Issues
- Verify JWT_SECRET is set
- Check token expiration
- Ensure token is included in Authorization header

## Next Steps

1. Read `API_DOCUMENTATION.md` for detailed API usage
2. Set up your contacts and tags
3. Configure your broadcast campaigns
4. Test the chatbot functionality
5. Set up monitoring and alerts

## Support

For issues or questions, check the documentation or review the code comments.
