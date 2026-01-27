const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const queueService = require('../services/queueService');
const whatsappService = require('../services/whatsappService');
const logger = require('../utils/logger');

/**
 * Basic health check
 */
router.get('/', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0'
    };

    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    logger.logError(error);
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      message: error.message
    });
  }
});

/**
 * Detailed health check with dependencies
 */
router.get('/detailed', async (req, res) => {
  const checks = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    checks: {}
  };

  // Check MongoDB
  try {
    const mongoState = mongoose.connection.readyState;
    checks.checks.mongodb = {
      status: mongoState === 1 ? 'connected' : 'disconnected',
      readyState: mongoState,
      // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    };
    
    if (mongoState !== 1) {
      checks.status = 'degraded';
    }
  } catch (error) {
    checks.checks.mongodb = {
      status: 'error',
      error: error.message
    };
    checks.status = 'unhealthy';
  }

  // Check Redis/Queue
  try {
    const queueStats = await queueService.getQueueStats();
    checks.checks.queue = {
      status: queueService.isConnected ? 'connected' : 'test_mode',
      stats: queueStats
    };
  } catch (error) {
    checks.checks.queue = {
      status: 'error',
      error: error.message
    };
    checks.status = checks.status === 'healthy' ? 'degraded' : 'unhealthy';
  }

  // Check WhatsApp Service
  try {
    const whatsappConfig = whatsappService.isConfigured();
    const connectionTest = await whatsappService.testConnection();
    
    checks.checks.whatsapp = {
      status: connectionTest.connected ? 'connected' : 
              whatsappConfig.configured ? 'configured' : 'not_configured',
      mode: connectionTest.mode || whatsappConfig.mode,
      connected: connectionTest.connected || false,
      message: connectionTest.message,
      missing: whatsappConfig.missing || [],
      error: connectionTest.error
    };

    if (!connectionTest.connected && !whatsappService.testMode) {
      checks.status = checks.status === 'healthy' ? 'degraded' : checks.status;
    }
  } catch (error) {
    checks.checks.whatsapp = {
      status: 'error',
      error: error.message
    };
  }

  // Check memory usage
  const memoryUsage = process.memoryUsage();
  checks.checks.memory = {
    status: 'ok',
    heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + ' MB',
    heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + ' MB',
    rss: Math.round(memoryUsage.rss / 1024 / 1024) + ' MB'
  };

  const statusCode = checks.status === 'healthy' ? 200 : 
                     checks.status === 'degraded' ? 200 : 503;

  res.status(statusCode).json({
    success: checks.status !== 'unhealthy',
    data: checks
  });
});

/**
 * Readiness probe (for Kubernetes/Docker)
 */
router.get('/ready', async (req, res) => {
  const mongoState = mongoose.connection.readyState;
  
  if (mongoState === 1) {
    res.status(200).json({ status: 'ready' });
  } else {
    res.status(503).json({ status: 'not ready' });
  }
});

/**
 * Liveness probe (for Kubernetes/Docker)
 */
router.get('/live', (req, res) => {
  res.status(200).json({ status: 'alive' });
});

/**
 * Test WhatsApp Meta API connection
 */
router.get('/whatsapp/test', async (req, res) => {
  try {
    const result = await whatsappService.testConnection();
    
    // Always return 200 - connection status is information, not an error
    // The frontend checks `success` and `data.connected` to determine status
    if (result.connected) {
      res.json({
        success: true,
        message: result.message,
        data: {
          connected: true,
          mode: result.mode,
          phoneNumber: result.phoneNumber,
          verifiedName: result.verifiedName
        }
      });
    } else {
      res.status(200).json({
        success: false,
        message: result.message || 'WhatsApp API connection failed',
        data: {
          connected: false,
          mode: result.mode,
          error: result.error,
          errorCode: result.errorCode,
          errorType: result.errorType,
          hint: result.hint,
          troubleshooting: result.troubleshooting,
          missing: result.missing
        }
      });
    }
  } catch (error) {
    logger.logError(error);
    res.status(500).json({
      success: false,
      message: 'Error testing WhatsApp connection',
      error: error.message
    });
  }
});

module.exports = router;
