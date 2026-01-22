const Broadcast = require('../models/Broadcast');
const Contact = require('../models/Contact');
const Message = require('../models/Message');
const whatsappService = require('../services/whatsappService');

exports.sendBroadcast = async (req, res) => {
  try {
    const { name, message, contactIds, tagIds } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    // Get recipients
    let recipients = [];
    
    if (contactIds && contactIds.length > 0) {
      recipients = await Contact.find({
        _id: { $in: contactIds },
        createdBy: req.user._id,
        isActive: true
      });
    } else if (tagIds && tagIds.length > 0) {
      recipients = await Contact.find({
        tags: { $in: tagIds },
        createdBy: req.user._id,
        isActive: true
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Either contactIds or tagIds must be provided'
      });
    }

    if (recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No recipients found'
      });
    }

    // Create broadcast record
    const broadcast = new Broadcast({
      name: name || `Broadcast ${new Date().toISOString()}`,
      message,
      recipients: recipients.map(r => r._id),
      tags: tagIds || [],
      totalRecipients: recipients.length,
      status: 'sending',
      startedAt: new Date(),
      createdBy: req.user._id
    });

    await broadcast.save();

    // Send messages asynchronously
    sendMessagesAsync(broadcast, recipients, message, req.user._id);

    res.json({
      success: true,
      message: 'Broadcast started',
      data: {
        broadcastId: broadcast._id,
        totalRecipients: recipients.length,
        status: 'sending'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

async function sendMessagesAsync(broadcast, recipients, messageText, userId) {
  let sentCount = 0;
  let failedCount = 0;

  for (const recipient of recipients) {
    try {
      // Send message via WhatsApp
      const result = await whatsappService.sendMessage(
        recipient.phoneNumber,
        messageText
      );

      // Create message record
      const message = new Message({
        contact: recipient._id,
        phoneNumber: recipient.phoneNumber,
        message: messageText,
        type: 'broadcast',
        status: 'sent',
        whatsappMessageId: result.messageId,
        broadcastId: broadcast._id,
        sentAt: new Date(),
        createdBy: userId
      });

      await message.save();
      sentCount++;

      // Update broadcast progress
      await Broadcast.findByIdAndUpdate(broadcast._id, {
        sentCount
      });

      // Rate limiting: wait 1 second between messages to avoid API limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Failed to send to ${recipient.phoneNumber}:`, error);
      
      // Create failed message record
      const message = new Message({
        contact: recipient._id,
        phoneNumber: recipient.phoneNumber,
        message: messageText,
        type: 'broadcast',
        status: 'failed',
        error: error.message,
        broadcastId: broadcast._id,
        createdBy: userId
      });

      await message.save();
      failedCount++;

      await Broadcast.findByIdAndUpdate(broadcast._id, {
        failedCount
      });
    }
  }

  // Update broadcast status
  await Broadcast.findByIdAndUpdate(broadcast._id, {
    status: 'completed',
    sentCount,
    failedCount,
    completedAt: new Date()
  });
}

exports.getBroadcastHistory = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const broadcasts = await Broadcast.find({ createdBy: req.user._id })
      .populate('recipients', 'name phoneNumber')
      .populate('tags', 'name color')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Broadcast.countDocuments({ createdBy: req.user._id });

    res.json({
      success: true,
      data: broadcasts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getBroadcastDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const broadcast = await Broadcast.findOne({
      _id: id,
      createdBy: req.user._id
    })
      .populate('recipients', 'name phoneNumber')
      .populate('tags', 'name color');

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    // Get message details
    const messages = await Message.find({ broadcastId: id })
      .populate('contact', 'name phoneNumber')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        broadcast,
        messages
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
