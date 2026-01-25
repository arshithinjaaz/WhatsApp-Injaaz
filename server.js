const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Import routes
const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contacts');
const broadcastRoutes = require('./routes/broadcast');
const chatbotRoutes = require('./routes/chatbot');
const tagRoutes = require('./routes/tags');
const ticketRoutes = require('./routes/tickets');
const analyticsRoutes = require('./routes/analytics');
const messageRoutes = require('./routes/messages');
const templateRoutes = require('./routes/templates');
const webhookRoutes = require('./routes/webhook');
const importRoutes = require('./routes/import');

// Import services
const queueService = require('./services/queueService');
const schedulerService = require('./services/schedulerService');

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Database connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-injaaz';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('\n📋 To fix this issue:');
    console.log('   1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
    console.log('   2. Start MongoDB service: mongod');
    console.log('   OR');
    console.log('   3. Use MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas');
    console.log('      Then update MONGODB_URI in your .env file\n');
    console.log('⚠️  Server will continue but database operations will fail until MongoDB is connected.\n');
  }
};

connectDB();

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'WhatsApp Injaaz API', 
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      contacts: '/api/contacts',
      broadcast: '/api/broadcast',
      chatbot: '/api/chatbot',
      tags: '/api/tags',
      tickets: '/api/tickets',
      analytics: '/api/analytics',
      messages: '/api/messages',
      templates: '/api/templates',
      webhook: '/api/webhook',
      import: '/api/import'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/broadcast', broadcastRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/webhook', webhookRoutes);
app.use('/api/import', importRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 3000;

// Initialize services and start server
const startServer = async () => {
  try {
    // Initialize queue service
    await queueService.initialize();
    
    // Start scheduler
    schedulerService.start();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📱 WhatsApp Injaaz API ready`);
      console.log(`📊 Queue service: ${queueService.isConnected ? 'connected' : 'test mode'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down...');
  schedulerService.stop();
  await queueService.shutdown();
  process.exit(0);
});

startServer();

module.exports = app;
