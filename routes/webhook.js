const express = require('express');
const router = express.Router();
const whatsappService = require('../services/whatsappService');
const chatbotService = require('../services/chatbotService');
const Contact = require('../models/Contact');
const Message = require('../models/Message');

/**
 * Webhook verification (GET)
 * Meta sends a GET request to verify webhook URL
 */
router.get('/', (req, res) => {
  console.log('📥 Webhook verification request received');
  
  const result = whatsappService.verifyWebhook(req.query);
  
  if (result.success) {
    res.status(200).send(result.challenge);
  } else {
    res.status(403).send('Verification failed');
  }
});

/**
 * Webhook events (POST)
 * Meta sends message and status updates here
 */
router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    // Verify signature (security)
    const signature = req.headers['x-hub-signature-256'];
    const rawBody = req.body;
    
    // Parse body if it's raw
    let webhookData;
    if (Buffer.isBuffer(rawBody)) {
      // Verify signature with raw body
      if (!whatsappService.verifyWebhookSignature(rawBody, signature)) {
        console.log('❌ Invalid webhook signature');
        return res.status(401).send('Invalid signature');
      }
      webhookData = JSON.parse(rawBody.toString());
    } else {
      webhookData = rawBody;
    }

    console.log('📥 Webhook event received');
    console.log('   Entry count:', webhookData.entry?.length || 0);
    if (webhookData.entry?.[0]?.changes?.[0]?.value) {
      const value = webhookData.entry[0].changes[0].value;
      console.log('   Has messages:', !!value.messages);
      console.log('   Has statuses:', !!value.statuses);
      if (value.statuses) {
        console.log('   Status count:', value.statuses.length);
      }
    }
    // Full payload logged for debugging (can be verbose)
    // console.log('📥 Full webhook payload:', JSON.stringify(webhookData, null, 2));

    // Always respond 200 quickly (Meta expects fast response)
    res.status(200).send('EVENT_RECEIVED');

    // Process webhook asynchronously
    processWebhookAsync(webhookData);
    
  } catch (error) {
    console.error('Webhook error:', error);
    // Still return 200 to prevent Meta from retrying
    res.status(200).send('EVENT_RECEIVED');
  }
});

/**
 * Process webhook data asynchronously
 */
async function processWebhookAsync(webhookData) {
  try {
    const results = await whatsappService.processWebhook(webhookData);

    // Process incoming messages
    for (const message of results.messages) {
      await handleIncomingMessage(message);
    }

    // Process status updates
    if (results.statuses.length > 0) {
      console.log(`📬 Processing ${results.statuses.length} status update(s)`);
      for (const status of results.statuses) {
        console.log(`   📬 Status update: ${status.messageId} -> ${status.status} (recipient: ${status.recipientId})`);
        if (status.error) {
          console.log(`   ⚠️ Status error: ${JSON.stringify(status.error)}`);
        }
        // Status is already updated by whatsappService.updateMessageStatus in processWebhook
      }
    } else {
      console.log('📬 No status updates in this webhook payload');
    }
  } catch (error) {
    console.error('Async webhook processing error:', error);
  }
}

/**
 * Handle incoming message
 */
async function handleIncomingMessage(messageData) {
  try {
    console.log(`📩 Incoming message from ${messageData.from}: ${messageData.text}`);

    // Find or create contact
    let contact = await Contact.findOne({ phoneNumber: messageData.from });
    
    if (!contact) {
      // Create new contact from incoming message
      contact = await Contact.create({
        name: `WhatsApp User ${messageData.from.slice(-4)}`,
        phoneNumber: messageData.from,
        source: 'whatsapp_incoming',
        // Note: createdBy would need a system user or the first admin
      });
      console.log(`👤 New contact created: ${contact.name}`);
    }

    // Save incoming message
    const savedMessage = await Message.create({
      contact: contact._id,
      phoneNumber: messageData.from,
      message: messageData.text || '[Media message]',
      type: 'inbound',
      direction: 'inbound',
      status: 'delivered',
      whatsappMessageId: messageData.messageId,
      deliveredAt: messageData.timestamp,
      // No createdBy for inbound messages - they come from external users
    });
    
    console.log(`✅ Incoming message saved: ${savedMessage._id}`);

    // Update contact's 24-hour window: last inbound message time
    contact.lastMessageAt = new Date();
    contact.lastMessageType = 'inbound';
    contact.totalMessagesReceived = (contact.totalMessagesReceived || 0) + 1;
    await contact.save();

    // Process with chatbot if text message
    if (messageData.text) {
      const chatbotResponse = await chatbotService.processMessage(
        messageData.from,
        messageData.text
      );

      if (chatbotResponse && chatbotResponse.reply) {
        // Send chatbot response
        const sendResult = await whatsappService.sendMessage(
          messageData.from,
          chatbotResponse.reply
        );

        console.log(`🤖 Chatbot replied to ${messageData.from}`);
      }
    }
  } catch (error) {
    console.error('Error handling incoming message:', error);
  }
}

/**
 * Webhook status endpoint (for debugging)
 */
router.get('/status', (req, res) => {
  const config = whatsappService.isConfigured();
  
  res.json({
    success: true,
    webhook: {
      url: `${req.protocol}://${req.get('host')}/api/webhook`,
      verifyToken: process.env.WEBHOOK_VERIFY_TOKEN ? '****' + process.env.WEBHOOK_VERIFY_TOKEN.slice(-4) : 'not set',
      note: 'Make sure "message_status" is subscribed in Meta dashboard'
    },
    whatsapp: config,
    instructions: {
      metaDashboard: 'Go to Meta for Developers → Your App → WhatsApp → Configuration',
      subscribeTo: ['messages', 'message_status'],
      verifyToken: 'Must match WEBHOOK_VERIFY_TOKEN in .env'
    }
  });
});

/**
 * Test endpoint to check recent messages and their status
 */
router.get('/test-status', async (req, res) => {
  try {
    const recentMessages = await Message.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('whatsappMessageId status phoneNumber message createdAt sentAt deliveredAt readAt')
      .populate('contact', 'name phoneNumber');
    
    res.json({
      success: true,
      count: recentMessages.length,
      messages: recentMessages.map(msg => ({
        id: msg._id,
        whatsappMessageId: msg.whatsappMessageId,
        status: msg.status,
        phoneNumber: msg.phoneNumber,
        contact: msg.contact?.name || 'N/A',
        createdAt: msg.createdAt,
        sentAt: msg.sentAt,
        deliveredAt: msg.deliveredAt,
        readAt: msg.readAt,
        hasWhatsAppId: !!msg.whatsappMessageId
      })),
      note: 'Check if whatsappMessageId exists and status updates are happening'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
