# WhatsApp Injaaz Dashboard

Modern React-based dashboard for managing WhatsApp messages, contacts, broadcasts, and tickets.

## Features

- 📊 **Dashboard Overview** - Real-time statistics and analytics
- 👥 **Contact Management** - Add, edit, tag, and organize contacts
- 📢 **Broadcast Campaigns** - Create and manage bulk messaging campaigns
- 💬 **Team Inbox** - Collaborative ticket management interface
- 🎫 **Ticket System** - Track and manage customer support tickets
- 🏷️ **Tag Management** - Organize contacts with custom tags
- 📈 **Analytics** - Visual charts and performance metrics
- 📝 **Message Templates** - Manage WhatsApp message templates
- 📱 **Message History** - View all sent messages with status tracking

## Tech Stack

- **React 18** - UI framework
- **React Router** - Routing
- **TanStack Query** - Data fetching and caching
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Vite** - Build tool
- **Axios** - HTTP client

## Setup

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Start development server:
```bash
npm run dev
```

The dashboard will be available at `http://localhost:3001`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable components
│   ├── contexts/       # React contexts (Auth)
│   ├── pages/          # Page components
│   ├── services/       # API services
│   ├── App.jsx         # Main app component
│   └── main.jsx        # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Pages

- **Dashboard** (`/`) - Overview with statistics
- **Team Inbox** (`/inbox`) - Ticket management interface
- **Contacts** (`/contacts`) - Contact list and management
- **Broadcasts** (`/broadcasts`) - Campaign management
- **Messages** (`/messages`) - Message history
- **Tickets** (`/tickets`) - Support tickets
- **Tags** (`/tags`) - Tag management
- **Templates** (`/templates`) - Message templates
- **Analytics** (`/analytics`) - Performance metrics

## API Integration

The frontend communicates with the backend API at `/api`. Make sure the backend server is running on port 3000.

## Environment Variables

Create a `.env` file if needed:
```env
VITE_API_URL=http://localhost:3000
```
