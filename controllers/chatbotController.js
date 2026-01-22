const chatbotService = require('../services/chatbotService');
const whatsappService = require('../services/whatsappService');
const Contact = require('../models/Contact');
const Ticket = require('../models/Ticket');

exports.webhook = async (req, res) => {
  try {
    // Verify webhook (for WhatsApp Business API)
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    // Webhook verification
    if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }

    // Process incoming message
    const messageData = await whatsappService.processIncomingMessage(req.body);
    
    if (messageData && messageData.from && messageData.body) {
      // Process with chatbot
      const result = await chatbotService.processMessage(
        messageData.from,
        messageData.body
      );

      if (result.shouldSend) {
        await whatsappService.sendMessage(messageData.from, result.response);
      }
    }

    // Handle status updates
    const statusUpdate = extractStatusUpdate(req.body);
    if (statusUpdate) {
      await whatsappService.updateMessageStatus(
        statusUpdate.messageId,
        statusUpdate.status,
        statusUpdate.timestamp
      );
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

function extractStatusUpdate(webhookData) {
  // Extract status update from webhook (implementation depends on provider)
  // This is a placeholder
  return null;
}

exports.getTickets = async (req, res) => {
  try {
    const { status, contactId, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (contactId) {
      query.contact = contactId;
    }

    const tickets = await Ticket.find(query)
      .populate('contact', 'name phoneNumber')
      .populate('assignedTo', 'username email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Ticket.countDocuments(query);

    res.json({
      success: true,
      data: tickets,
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

exports.updateTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assignedTo } = req.body;

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignedTo) ticket.assignedTo = assignedTo;

    if (status === 'resolved') {
      ticket.resolvedAt = new Date();
    } else if (status === 'closed') {
      ticket.closedAt = new Date();
    }

    await ticket.save();

    // Notify contact via chatbot service
    await chatbotService.handleUpdateTicket(ticket.ticketNumber, {
      status: ticket.status,
      priority: ticket.priority
    });

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
