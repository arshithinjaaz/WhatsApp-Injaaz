const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import logging and error handling
const logger = require('./utils/logger');
const { errorHandler, notFound } = require('./utils/errorHandler');
const requestLogger = require('./middleware/requestLogger');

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
const healthRoutes = require('./routes/health');
const monitoringRoutes = require('./routes/monitoring');
const userRoutes = require('./routes/users');

// Swagger documentation
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./utils/swagger');

// Import services with error handling
let queueService, schedulerService;
try {
  queueService = require('./services/queueService');
  schedulerService = require('./services/schedulerService');
  console.log('✅ Services loaded successfully');
} catch (error) {
  console.error('❌ Error loading services:', error)
  console.error(error.stack);
  process.exit(1);
}

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"], // Allow Google Fonts stylesheets
      scriptSrc: ["'self'"], // Allow scripts from same origin
      imgSrc: ["'self'", "data:", "https:"], // Allow images from same origin, data URIs, and HTTPS URLs
      connectSrc: ["'self'"], // Allow API calls to same origin
      fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"], // Allow Google Fonts
      objectSrc: ["'none'"], // Disallow plugins
      mediaSrc: ["'self'"], // Allow media from same origin
      frameSrc: ["'none'"], // Disallow iframes
    },
  },
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging (before routes)
app.use(requestLogger);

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
    
    // Set connection options to prevent crashes
    mongoose.set('strictQuery', false);
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    });
    
    logger.info('✅ MongoDB connected successfully');
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    logger.logError(err, { context: 'MongoDB connection' });
    logger.warn('⚠️  MongoDB connection failed - Server will continue but database operations will fail');
    console.error('⚠️  MongoDB connection failed:', err.message);
    console.log('   💡 Make sure MongoDB is running:');
    console.log('      - Check service: Get-Service MongoDB');
    console.log('      - Or use MongoDB Atlas (update MONGODB_URI in .env)');
    console.log('   ⚠️  Server will continue but database operations will fail');
    console.log('');
  }
};

// Connect to database (non-blocking)
connectDB().catch(err => {
  console.error('MongoDB connection error:', err.message);
});

// Handle favicon requests (browsers automatically request this)
app.get('/favicon.ico', (req, res) => {
  res.status(204).end(); // No Content
});

// API info endpoint (not root, so it doesn't interfere with frontend)
app.get('/api', (req, res) => {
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
      import: '/api/import',
      health: '/api/health',
      monitoring: '/api/monitoring',
      users: '/api/users',
      docs: '/api-docs'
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
app.use('/api/health', healthRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/users', userRoutes);

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'WhatsApp Injaaz API Documentation'
}));

// Serve static files from React app (frontend/dist)
const frontendPath = path.join(__dirname, 'frontend', 'dist');
if (fs.existsSync(frontendPath)) {
  // Serve static assets (CSS, JS, images, etc.)
  app.use(express.static(frontendPath));
  
  // Serve React app for all non-API routes (React Router)
  // This must be AFTER all API routes but BEFORE error handlers
  app.get('*', (req, res, next) => {
    // Skip API routes and docs - let them be handled by their routes
    if (req.path.startsWith('/api') || req.path.startsWith('/api-docs')) {
      return next();
    }
    // Serve React app's index.html for all other routes (including root)
    const indexPath = path.join(frontendPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(path.resolve(indexPath));
    } else {
      console.warn(`⚠️  Frontend index.html not found at: ${indexPath}`);
      next(); // Let error handler catch it
    }
  });
} else {
  console.warn(`⚠️  Frontend build directory not found: ${frontendPath}`);
  console.warn('   Frontend will not be served. Make sure to build frontend first.');
}

// Error handling (must be after all routes)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Initialize services and start server
const startServer = async () => {
  try {
    console.log('🚀 Starting WhatsApp Injaaz Server...');
    console.log(`📋 Port: ${PORT}`);
    
    // Initialize queue service
    console.log('📦 Initializing queue service...');
    try {
      await queueService.initialize();
      console.log('✅ Queue service initialized');
    } catch (error) {
      console.error('⚠️  Queue service initialization error:', error.message);
      console.log('   Continuing with in-memory queue mode...');
    }
    
    // Start scheduler
    console.log('⏰ Starting scheduler service...');
    try {
      schedulerService.start();
      console.log('✅ Scheduler service started');
    } catch (error) {
      console.error('⚠️  Scheduler service error:', error.message);
      console.log('   Continuing without scheduler...');
    }

    app.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════════════');
      console.log('✅ WhatsApp Injaaz API Server Started Successfully!');
      console.log('═══════════════════════════════════════════════════════');
      console.log(`🌐 Server running on: http://localhost:${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`📊 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📦 Queue Service: ${queueService.isConnected ? '✅ Connected (Redis)' : '🧪 Test Mode (In-Memory)'}`);
      console.log(`💾 Database: ${mongoose.connection.readyState === 1 ? '✅ Connected' : '⚠️  Not Connected'}`);
      console.log('═══════════════════════════════════════════════════════');
      console.log('');
      
      logger.info(`Server running on port ${PORT}`);
      logger.info(`WhatsApp Injaaz API ready`);
      logger.info(`Queue service: ${queueService.isConnected ? 'connected' : 'test mode'}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Server startup failed:', error);
    logger.logError(error, { context: 'Server startup' });
    console.log('');
    console.log('💡 Troubleshooting:');
    console.log('   1. Check MongoDB is running: Get-Service MongoDB');
    console.log('   2. Check .env file has correct MONGODB_URI');
    console.log('   3. Check all required environment variables are set');
    console.log('');
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  schedulerService.stop();
  await queueService.shutdown();
  logger.info('Shutdown complete');
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully...');
  schedulerService.stop();
  await queueService.shutdown();
  logger.info('Shutdown complete');
  process.exit(0);
});

startServer().catch((error) => {
  console.error('❌ Unhandled error in startServer:', error);
  console.error(error.stack);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  logger.logError(reason, { context: 'Unhandled promise rejection' });
  // Don't exit in production, but log the error
  if (process.env.NODE_ENV === 'production') {
    console.error('⚠️  Unhandled rejection logged, continuing...');
  } else {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  logger.logError(error, { context: 'Uncaught exception' });
  process.exit(1);
});

module.exports = app;
