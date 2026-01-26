const mongoose = require('mongoose');
const Message = require('../models/Message');
const Broadcast = require('../models/Broadcast');
const Contact = require('../models/Contact');
const Ticket = require('../models/Ticket');

exports.getOverview = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    // req.user._id is already an ObjectId from mongoose, but ensure it's valid
    const userId = req.user._id;

    // Get message statistics
    const messageStats = await Message.aggregate([
      { $match: { createdBy: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const stats = {
      totalSent: 0,
      delivered: 0,
      pending: 0,
      failed: 0,
      read: 0
    };

    messageStats.forEach(stat => {
      stats.totalSent += stat.count;
      if (stat._id === 'delivered' || stat._id === 'read') {
        stats.delivered += stat.count;
      }
      if (stat._id === 'pending') {
        stats.pending += stat.count;
      }
      if (stat._id === 'failed') {
        stats.failed += stat.count;
      }
      if (stat._id === 'read') {
        stats.read += stat.count;
      }
    });

    // Get total counts
    const [totalContacts, totalBroadcasts, totalTickets] = await Promise.all([
      Contact.countDocuments({ createdBy: userId }),
      Broadcast.countDocuments({ createdBy: userId }),
      Ticket.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        ...stats,
        totalContacts,
        totalBroadcasts,
        totalTickets,
        deliveryRate: stats.totalSent > 0 
          ? ((stats.delivered / stats.totalSent) * 100).toFixed(2) 
          : 0
      }
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch analytics overview'
    });
  }
};

exports.getMessageStats = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    // req.user._id is already an ObjectId from mongoose, but ensure it's valid
    const userId = req.user._id;
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const stats = await Message.aggregate([
      {
        $match: {
          createdBy: userId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.date': 1 }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Message stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch message statistics'
    });
  }
};
