const mongoose = require('mongoose');
const Broadcast = require('../models/Broadcast');
const Contact = require('../models/Contact');
const Message = require('../models/Message');
const Template = require('../models/Template');
const whatsappService = require('../services/whatsappService');

exports.sendBroadcast = async (req, res) => {
  try {
    const { name, message, templateId, templateVariables, contactIds, tagIds } = req.body;

    // Either message or templateId required
    if (!message && !templateId) {
      return res.status(400).json({
        success: false,
        message: 'Either message or templateId is required'
      });
    }

    // If using template, verify it's approved (admin can use any template)
    let template = null;
    if (templateId) {
      const templateQuery = { _id: templateId, status: 'APPROVED' };
      if (req.user.role !== 'admin') {
        templateQuery.createdBy = req.user._id;
      }
      
      template = await Template.findOne(templateQuery);

      if (!template) {
        return res.status(400).json({
          success: false,
          message: 'Template not found or not approved'
        });
      }
    }

    // Get recipients (admin can use any contact)
    let recipients = [];
    const contactQuery = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    
    if (contactIds && contactIds.length > 0) {
      recipients = await Contact.find({
        _id: { $in: contactIds },
        ...contactQuery,
        isActive: true
      });
    } else if (tagIds && tagIds.length > 0) {
      recipients = await Contact.find({
        tags: { $in: tagIds },
        ...contactQuery,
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
      message: message || template?.components?.body?.text,
      template: template?._id,
      templateName: template?.name,
      recipients: recipients.map(r => r._id),
      tags: tagIds || [],
      totalRecipients: recipients.length,
      status: 'sending',
      startedAt: new Date(),
      createdBy: req.user._id
    });

    await broadcast.save();

    // Send messages asynchronously
    sendMessagesAsync(broadcast, recipients, message, template, templateVariables, req.user._id);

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

async function sendMessagesAsync(broadcast, recipients, messageText, template, templateVariables, userId) {
  let sentCount = 0;
  let failedCount = 0;
  let deliveredCount = 0;

  for (const recipient of recipients) {
    try {
      let result;
      let finalMessage;

      if (template) {
        // Send template message
        // Build template components with variables
        const components = buildTemplateComponents(template, templateVariables, recipient);
        
        result = await whatsappService.sendTemplateMessage(
          recipient.phoneNumber,
          template.name,
          template.language,
          components
        );

        // Render the message for record keeping
        finalMessage = template.components?.body?.text || 'Template message';
        if (templateVariables) {
          Object.keys(templateVariables).forEach(key => {
            finalMessage = finalMessage.replace(`{{${key}}}`, templateVariables[key]);
          });
        }
      } else {
        // Send regular text message
        result = await whatsappService.sendMessage(
          recipient.phoneNumber,
          messageText
        );
        finalMessage = messageText;
      }

      // Create message record
      const message = new Message({
        contact: recipient._id,
        phoneNumber: recipient.phoneNumber,
        message: finalMessage,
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

      // Update template stats
      if (template) {
        await Template.findByIdAndUpdate(template._id, {
          $inc: { 'stats.sent': 1 },
          'stats.lastUsed': new Date()
        });
      }

      // Rate limiting: wait between messages to avoid API limits
      // WhatsApp Cloud API allows ~80 messages/second, but we'll be conservative
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`Failed to send to ${recipient.phoneNumber}:`, error);
      
      // Create failed message record
      const message = new Message({
        contact: recipient._id,
        phoneNumber: recipient.phoneNumber,
        message: messageText || template?.components?.body?.text || 'Failed message',
        type: 'broadcast',
        status: 'failed',
        error: error.message,
        broadcastId: broadcast._id,
        createdBy: userId
      });

      await message.save();
      failedCount++;

      // Update template stats
      if (template) {
        await Template.findByIdAndUpdate(template._id, {
          $inc: { 'stats.failed': 1 }
        });
      }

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
    deliveredCount,
    completedAt: new Date()
  });
}

/**
 * Build template components with variable values
 */
function buildTemplateComponents(template, variables = {}, contact) {
  const components = [];

  // Add body parameters
  if (template.components?.body?.variables?.length > 0) {
    const bodyParams = template.components.body.variables.map((v, index) => {
      // Try to get value from variables, or use contact data, or example
      let value = variables[v.index] || variables[index + 1];
      
      // Auto-substitute common contact fields
      if (!value) {
        if (v.index === 1 && contact.name) {
          value = contact.name.split(' ')[0]; // First name
        } else {
          value = v.example || `Value${v.index}`;
        }
      }

      return { type: 'text', text: value };
    });

    components.push({
      type: 'body',
      parameters: bodyParams
    });
  }

  // Add header parameters if applicable
  if (template.components?.header?.type === 'TEXT' && template.components.header.text?.includes('{{')) {
    components.push({
      type: 'header',
      parameters: [{ type: 'text', text: variables.header || contact.name || 'Customer' }]
    });
  }

  return components;
}

exports.getBroadcastHistory = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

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
    console.error('Get broadcast history error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch broadcast history'
    });
  }
};

exports.getBroadcastDetails = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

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
    console.error('Get broadcast details error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch broadcast details'
    });
  }
};

/**
 * Schedule a broadcast for later
 */
exports.scheduleBroadcast = async (req, res) => {
  try {
    const { name, message, templateId, templateVariables, contactIds, tagIds, scheduledAt } = req.body;

    if (!scheduledAt) {
      return res.status(400).json({
        success: false,
        message: 'scheduledAt is required'
      });
    }

    const scheduledTime = new Date(scheduledAt);
    if (scheduledTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Scheduled time must be in the future'
      });
    }

    // Get template if specified
    let template = null;
    if (templateId) {
      template = await Template.findOne({
        _id: templateId,
        createdBy: req.user._id,
        status: 'APPROVED'
      });

      if (!template) {
        return res.status(400).json({
          success: false,
          message: 'Template not found or not approved'
        });
      }
    }

    // Get recipients
    let recipients = [];
    if (contactIds && contactIds.length > 0) {
      recipients = await Contact.find({
        _id: { $in: contactIds },
        createdBy: req.user._id,
        isActive: true,
        optedOut: { $ne: true }
      });
    } else if (tagIds && tagIds.length > 0) {
      recipients = await Contact.find({
        tags: { $in: tagIds },
        createdBy: req.user._id,
        isActive: true,
        optedOut: { $ne: true }
      });
    }

    if (recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active recipients found'
      });
    }

    // Create broadcast with scheduled status
    const broadcast = new Broadcast({
      name: name || `Scheduled Broadcast ${scheduledTime.toISOString()}`,
      message: message || template?.components?.body?.text,
      template: template?._id,
      templateName: template?.name,
      templateVariables: templateVariables || {},
      recipients: recipients.map(r => r._id),
      tags: tagIds || [],
      totalRecipients: recipients.length,
      status: 'scheduled',
      scheduledAt: scheduledTime,
      createdBy: req.user._id
    });

    await broadcast.save();

    res.status(201).json({
      success: true,
      message: `Broadcast scheduled for ${scheduledTime.toLocaleString()}`,
      data: {
        broadcastId: broadcast._id,
        scheduledAt: scheduledTime,
        totalRecipients: recipients.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get scheduled broadcasts
 */
exports.getScheduledBroadcasts = async (req, res) => {
  try {
    const broadcasts = await Broadcast.find({
      createdBy: req.user._id,
      status: 'scheduled',
      scheduledAt: { $gt: new Date() }
    })
      .populate('template', 'name')
      .sort({ scheduledAt: 1 });

    res.json({
      success: true,
      data: broadcasts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Cancel a scheduled broadcast
 */
exports.cancelBroadcast = async (req, res) => {
  try {
    const broadcast = await Broadcast.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    if (!['scheduled', 'draft'].includes(broadcast.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only scheduled or draft broadcasts can be cancelled'
      });
    }

    broadcast.status = 'cancelled';
    await broadcast.save();

    res.json({
      success: true,
      message: 'Broadcast cancelled',
      data: broadcast
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Pause a running broadcast
 */
exports.pauseBroadcast = async (req, res) => {
  try {
    const broadcast = await Broadcast.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    if (broadcast.status !== 'sending') {
      return res.status(400).json({
        success: false,
        message: 'Only sending broadcasts can be paused'
      });
    }

    broadcast.status = 'paused';
    broadcast.pausedAt = new Date();
    await broadcast.save();

    // Pause queue jobs
    const queueService = require('../services/queueService');
    await queueService.pauseBroadcast(broadcast._id.toString());

    res.json({
      success: true,
      message: 'Broadcast paused',
      data: broadcast
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Resume a paused broadcast
 */
exports.resumeBroadcast = async (req, res) => {
  try {
    const broadcast = await Broadcast.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    }).populate('recipients');

    if (!broadcast) {
      return res.status(404).json({
        success: false,
        message: 'Broadcast not found'
      });
    }

    if (broadcast.status !== 'paused') {
      return res.status(400).json({
        success: false,
        message: 'Only paused broadcasts can be resumed'
      });
    }

    // Find recipients that haven't been sent to yet
    const sentMessages = await Message.find({
      broadcastId: broadcast._id,
      status: { $in: ['sent', 'delivered', 'read'] }
    }).select('contact');

    const sentContactIds = sentMessages.map(m => m.contact.toString());
    const remainingRecipients = broadcast.recipients
      .filter(r => !sentContactIds.includes(r._id.toString()))
      .map(r => r._id.toString());

    if (remainingRecipients.length === 0) {
      broadcast.status = 'completed';
      broadcast.completedAt = new Date();
      await broadcast.save();

      return res.json({
        success: true,
        message: 'Broadcast already completed - no remaining recipients',
        data: broadcast
      });
    }

    broadcast.status = 'sending';
    broadcast.resumedAt = new Date();
    await broadcast.save();

    // Re-queue remaining recipients
    const queueService = require('../services/queueService');
    await queueService.addBroadcastJob(
      broadcast._id.toString(),
      remainingRecipients,
      {
        templateId: broadcast.template?.toString(),
        templateVariables: broadcast.templateVariables,
        message: broadcast.message,
        userId: broadcast.createdBy.toString()
      }
    );

    res.json({
      success: true,
      message: `Broadcast resumed with ${remainingRecipients.length} remaining recipients`,
      data: broadcast
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get queue statistics
 */
exports.getQueueStats = async (req, res) => {
  try {
    const queueService = require('../services/queueService');
    const stats = await queueService.getQueueStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
