const axios = require('axios');
const Message = require('../models/Message');

class WhatsAppService {
  constructor() {
    this.apiUrl = process.env.WHATSAPP_API_URL;
    this.apiToken = process.env.WHATSAPP_API_TOKEN;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    
    // Twilio configuration (alternative)
    this.twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
    this.twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    this.twilioFrom = process.env.TWILIO_WHATSAPP_FROM;
    
    this.provider = process.env.WHATSAPP_PROVIDER || 'whatsapp_business'; // 'whatsapp_business' or 'twilio'
    this.testMode = process.env.TEST_MODE === 'true' || !this.apiToken; // Enable test mode if no token
  }

  /**
   * Send a WhatsApp message
   * @param {string} to - Phone number in format: 1234567890 (without +)
   * @param {string} message - Message text
   * @returns {Promise<Object>} - Response from WhatsApp API
   */
  async sendMessage(to, message) {
    try {
      // Test mode - simulate sending
      if (this.testMode) {
        console.log(`🧪 TEST MODE: Simulating message to ${to}`);
        console.log(`   Message: ${message.substring(0, 50)}...`);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Return mock response
        return {
          success: true,
          messageId: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          provider: 'test_mode',
          testMode: true
        };
      }

      const phoneNumber = this.formatPhoneNumber(to);
      
      if (this.provider === 'twilio') {
        return await this.sendViaTwilio(phoneNumber, message);
      } else {
        return await this.sendViaWhatsAppBusiness(phoneNumber, message);
      }
    } catch (error) {
      console.error('WhatsApp send error:', error);
      throw new Error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }

  /**
   * Send via WhatsApp Business API
   */
  async sendViaWhatsAppBusiness(to, message) {
    const url = `${this.apiUrl}/${this.phoneNumberId}/messages`;
    
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      type: 'text',
      text: {
        preview_url: false,
        body: message
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true,
      messageId: response.data.messages[0].id,
      provider: 'whatsapp_business'
    };
  }

  /**
   * Send via Twilio WhatsApp
   */
  async sendViaTwilio(to, message) {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.twilioAccountSid}/Messages.json`;
    
    const payload = new URLSearchParams({
      From: this.twilioFrom,
      To: `whatsapp:${to}`,
      Body: message
    });

    const response = await axios.post(url, payload, {
      auth: {
        username: this.twilioAccountSid,
        password: this.twilioAuthToken
      },
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    return {
      success: true,
      messageId: response.data.sid,
      provider: 'twilio'
    };
  }

  /**
   * Format phone number (remove +, spaces, etc.)
   */
  formatPhoneNumber(phone) {
    return phone.replace(/[+\s-()]/g, '');
  }

  /**
   * Verify webhook signature (for WhatsApp Business API)
   */
  verifyWebhookSignature(req) {
    // Implement webhook verification logic
    // This is a placeholder - implement based on your provider
    return true;
  }

  /**
   * Process incoming webhook message
   */
  async processIncomingMessage(webhookData) {
    // Test mode - simulate incoming message
    if (this.testMode) {
      console.log('🧪 TEST MODE: Simulating incoming webhook');
      return {
        from: '1234567890',
        body: 'Test message',
        messageId: `test_${Date.now()}`
      };
    }

    // Extract message data based on provider
    let messageData;
    
    if (this.provider === 'twilio') {
      messageData = {
        from: webhookData.From?.replace('whatsapp:', ''),
        body: webhookData.Body,
        messageId: webhookData.MessageSid
      };
    } else {
      // WhatsApp Business API format
      const entry = webhookData.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];
      
      messageData = {
        from: message?.from,
        body: message?.text?.body,
        messageId: message?.id
      };
    }

    return messageData;
  }

  /**
   * Update message status (for webhook callbacks)
   */
  async updateMessageStatus(messageId, status, timestamp) {
    try {
      const message = await Message.findOne({ whatsappMessageId: messageId });
      if (message) {
        message.status = status;
        if (status === 'delivered') {
          message.deliveredAt = timestamp || new Date();
        } else if (status === 'read') {
          message.readAt = timestamp || new Date();
        }
        await message.save();
      }
    } catch (error) {
      console.error('Error updating message status:', error);
    }
  }
}

module.exports = new WhatsAppService();
