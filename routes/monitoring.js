const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const mongoose = require('mongoose');
const Broadcast = require('../models/Broadcast');
const Message = require('../models/Message');
const Contact = require('../models/Contact');
const queueService = require('../services/queueService');
const logger = require('../utils/logger');

// All routes require authentication
router.use(auth);

/**
 * Get system statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id;

    // Get counts
    const [totalContacts, activeContacts, optedOutContacts, totalBroadcasts, 
           totalMessages, queueStats] = await Promise.all([
      Contact.countDocuments({ createdBy: userId }),
      Contact.countDocuments({ createdBy: userId, isActive: true, optedOut: { $ne: true } }),
      Contact.countDocuments({ createdBy: userId, optedOut: true }),
      Broadcast.countDocuments({ createdBy: userId }),
      Message.countDocuments({ createdBy: userId }),
      queueService.getQueueStats()
    ]);

    // Get message status breakdown
    const messageStatuses = await Message.aggregate([
      { $match: { createdBy: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusBreakdown = {
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
      pending: 0
    };

    messageStatuses.forEach(stat => {
      if (statusBreakdown.hasOwnProperty(stat._id)) {
        statusBreakdown[stat._id] = stat.count;
      }
    });

    // Get broadcast status breakdown
    const broadcastStatuses = await Broadcast.aggregate([
      { $match: { createdBy: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const broadcastBreakdown = {};
    broadcastStatuses.forEach(stat => {
      broadcastBreakdown[stat._id] = stat.count;
    });

    // Get recent activity (last 24 hours)
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [recentMessages, recentBroadcasts] = await Promise.all([
      Message.countDocuments({
        createdBy: userId,
        createdAt: { $gte: last24Hours }
      }),
      Broadcast.countDocuments({
        createdBy: userId,
        createdAt: { $gte: last24Hours }
      })
    ]);

    res.json({
      success: true,
      data: {
        contacts: {
          total: totalContacts,
          active: activeContacts,
          optedOut: optedOutContacts
        },
        broadcasts: {
          total: totalBroadcasts,
          breakdown: broadcastBreakdown
        },
        messages: {
          total: totalMessages,
          breakdown: statusBreakdown,
          recent24h: recentMessages
        },
        activity: {
          broadcasts24h: recentBroadcasts,
          messages24h: recentMessages
        },
        queue: queueStats
      }
    });
  } catch (error) {
    logger.logError(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * Get system performance metrics
 */
router.get('/performance', async (req, res) => {
  try {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    // Get database stats
    const dbStats = await mongoose.connection.db.stats();

    res.json({
      success: true,
      data: {
        memory: {
          heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          rss: Math.round(memoryUsage.rss / 1024 / 1024),
          external: Math.round(memoryUsage.external / 1024 / 1024)
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system
        },
        uptime: process.uptime(),
        database: {
          collections: dbStats.collections,
          dataSize: Math.round(dbStats.dataSize / 1024 / 1024),
          storageSize: Math.round(dbStats.storageSize / 1024 / 1024),
          indexes: dbStats.indexes,
          indexSize: Math.round(dbStats.indexSize / 1024 / 1024)
        }
      }
    });
  } catch (error) {
    logger.logError(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * Get error logs (last N errors)
 */
router.get('/errors', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const errorLogPath = path.join(__dirname, '..', 'logs', 'error.log');

    if (!fs.existsSync(errorLogPath)) {
      return res.json({
        success: true,
        data: {
          errors: [],
          message: 'No error log file found'
        }
      });
    }

    // Read last 50 lines of error log
    const logContent = fs.readFileSync(errorLogPath, 'utf8');
    const lines = logContent.split('\n').filter(line => line.trim());
    const recentErrors = lines.slice(-50).reverse();

    res.json({
      success: true,
      data: {
        errors: recentErrors.map(line => {
          try {
            return JSON.parse(line);
          } catch {
            return { raw: line };
          }
        }),
        count: recentErrors.length
      }
    });
  } catch (error) {
    logger.logError(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
