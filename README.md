# WhatsApp Injaaz - Broadcast API Application

A comprehensive WhatsApp broadcast API application with chatbot capabilities, contact tagging, ticket management, and a modern web dashboard - similar to [DoubleTick](https://doubletick.ae).

## Features

- 📢 **Bulk Messaging**: Send marketing messages to multiple contacts
- 🤖 **Chatbot**: Automated ticket creation and status updates
- 🏷️ **Contact Tagging**: Organize contacts into custom tag sets
- 🎫 **Ticket Management**: Create and track support tickets
- 🖥️ **Web Dashboard**: Modern React-based dashboard for managing everything
- 📊 **Analytics**: Visual charts and performance metrics
- 👥 **Team Inbox**: Collaborative ticket management interface
- 🔐 **Secure API**: JWT authentication and rate limiting
- 📱 **Message Tracking**: Monitor message delivery and status

## Tech Stack

### Backend
- **Node.js + Express** - RESTful API server
- **MongoDB + Mongoose** - Database and ODM
- **WhatsApp Business API / Twilio** - Messaging integration
- **JWT** - Authentication
- **Joi** - Input validation

### Frontend
- **React 18** - UI framework
- **React Router** - Routing
- **TanStack Query** - Data fetching
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Vite** - Build tool

## Project Structure

```
whatsapp-injaaz/
├── frontend/        # React dashboard application
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── contexts/    # React contexts
│   │   └── services/    # API services
│   └── package.json
├── models/          # Database models
├── routes/          # API routes
├── controllers/     # Business logic
├── services/        # External service integrations
├── middleware/      # Custom middleware
├── utils/           # Utility functions
└── server.js        # Application entry point
```

## Quick Start

### Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (see `.env.example`):
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
JWT_SECRET=your-secret-key
WHATSAPP_API_URL=your-whatsapp-api-endpoint
WHATSAPP_API_TOKEN=your-api-token
```

3. Start the backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:3000`

### Frontend Dashboard Setup

1. Navigate to frontend directory:
```bash
cd frontend
npm install
```

2. Start the development server:
```bash
npm run dev
```

Dashboard will run on `http://localhost:3001`

### Access the Dashboard

1. Register a new user via API or create one directly in the database
2. Login at `http://localhost:3001/login`
3. Start managing your WhatsApp campaigns!

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Contacts
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Create new contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact
- `POST /api/contacts/:id/tags` - Add tags to contact

### Broadcast
- `POST /api/broadcast/send` - Send bulk messages
- `GET /api/broadcast/history` - Get broadcast history

### Chatbot
- `POST /api/chatbot/webhook` - WhatsApp webhook endpoint
- `GET /api/chatbot/tickets` - Get all tickets

### Tags
- `GET /api/tags` - Get all tags
- `POST /api/tags` - Create new tag
- `DELETE /api/tags/:id` - Delete tag

### Analytics
- `GET /api/analytics/overview` - Get dashboard statistics
- `GET /api/analytics/messages` - Get message statistics

### Messages
- `GET /api/messages` - Get all messages
- `GET /api/messages/:id` - Get message details

## Dashboard Features

The web dashboard provides a user-friendly interface for:

- **Dashboard Overview** - Real-time statistics and key metrics
- **Contact Management** - Add, edit, search, and tag contacts
- **Broadcast Campaigns** - Create and monitor bulk messaging campaigns
- **Team Inbox** - Collaborative interface for managing customer tickets
- **Message History** - View all sent messages with delivery status
- **Ticket Management** - Track and resolve customer support tickets
- **Tag Management** - Organize contacts with custom tags and colors
- **Analytics** - Visual charts showing message performance
- **Templates** - Manage WhatsApp message templates

## Documentation

- [API Documentation](./API_DOCUMENTATION.md) - Complete API reference
- [Setup Guide](./SETUP_GUIDE.md) - Detailed setup instructions
- [Project Plan](./PROJECT_PLAN.md) - Architecture and design decisions
- [Frontend README](./frontend/README.md) - Dashboard documentation

## License

ISC
