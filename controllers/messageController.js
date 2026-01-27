const mongoose = require('mongoose');
const Message = require('../models/Message');
const Contact = require('../models/Contact');
const whatsappService = require('../services/whatsappService');

/**
 * Check if contact is within 24-hour customer service window (can receive normal text messages).
 * Window is open when the contact last sent an inbound message within 24 hours.
 */
function isWithin24HourWindow(contact) {
  if (!contact || !contact.lastMessageAt) return false;
  if (contact.lastMessageType !== 'inbound') return false;
  const hoursSince = (Date.now() - new Date(contact.lastMessageAt).getTime()) / (1000 * 60 * 60);
  return hoursSince < 24;
}

exports.getMessages = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    const { page = 1, limit = 50, status, type } = req.query;
    const query = { createdBy: req.user._id };

    if (status) {
      query.status = status;
    }

    if (type) {
      query.type = type;
    }

    const messages = await Message.find(query)
      .populate('contact', 'name phoneNumber')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Message.countDocuments(query);

    res.json({
      success: true,
      data: messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch messages'
    });
  }
};

exports.getMessage = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }
    const { id } = req.params;

    const message = await Message.findOne({
      _id: id,
      createdBy: req.user._id
    }).populate('contact', 'name phoneNumber email');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch message'
    });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    const { phoneNumber, message, contactId, type = 'manual' } = req.body;

    console.log('📤 Send message request:', { phoneNumber, message, contactId, type, userId: req.user._id });

    if (!phoneNumber || !message) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and message are required'
      });
    }

    // Get or create contact (admin can use any contact)
    const contactQuery = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    let contact = null;
    if (contactId) {
      contact = await Contact.findOne({ _id: contactId, ...contactQuery });
      console.log('🔍 Contact lookup by ID:', contactId, contact ? 'Found' : 'Not found');
    } else {
      contact = await Contact.findOne({ phoneNumber, ...contactQuery });
      console.log('🔍 Contact lookup by phone:', phoneNumber, contact ? 'Found' : 'Not found');
    }

    if (!contact) {
      console.error('❌ Contact not found for user:', req.user._id);
      return res.status(404).json({
        success: false,
        message: 'Contact not found. Please create the contact first.'
      });
    }

    // Check if contact is opted out
    if (contact.optedOut) {
      return res.status(400).json({
        success: false,
        message: 'This contact has opted out of receiving messages'
      });
    }

    // 24-hour window check: normal messages only allowed when contact messaged us within 24h
    if (!isWithin24HourWindow(contact)) {
      return res.status(400).json({
        success: false,
        code: 'WINDOW_CLOSED',
        message: 'The 24-hour customer service window has closed for this contact. Use an approved template to send a message (via Broadcasts), or ask this contact to message you first to reopen the window.',
        hint: 'Use a template'
      });
    }

    // Send message via WhatsApp service
    let result;
    try {
      console.log('📱 Sending message via WhatsApp service...');
      result = await whatsappService.sendMessage(phoneNumber, message);
      console.log('✅ WhatsApp service response:', result);
    } catch (error) {
      console.error('❌ WhatsApp service error:', error.message);
      console.error('Error stack:', error.stack);
      
      // Save failed message
      const failedMessage = await Message.create({
        contact: contact._id,
        phoneNumber: phoneNumber,
        message: message,
        type: type,
        status: 'failed',
        error: error.message || 'Failed to send message',
        createdBy: req.user._id
      });

      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to send message',
        data: failedMessage
      });
    }

    if (result && result.success) {
      // Save message to database
      const savedMessage = await Message.create({
        contact: contact._id,
        phoneNumber: phoneNumber,
        message: message,
        type: type,
        status: 'sent',
        whatsappMessageId: result.messageId,
        sentAt: new Date(),
        createdBy: req.user._id
      });

      res.json({
        success: true,
        message: 'Message sent successfully',
        data: savedMessage
      });
    } else {
      // Save failed message
      const failedMessage = await Message.create({
        contact: contact._id,
        phoneNumber: phoneNumber,
        message: message,
        type: type,
        status: 'failed',
        error: result?.error || 'Failed to send message',
        createdBy: req.user._id
      });

      res.status(400).json({
        success: false,
        message: result?.error || 'Failed to send message',
        data: failedMessage
      });
    }
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to send message'
    });
  }
};
