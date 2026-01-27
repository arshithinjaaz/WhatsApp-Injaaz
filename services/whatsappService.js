const axios = require('axios');
const crypto = require('crypto');
const Message = require('../models/Message');

/**
 * WhatsApp Cloud API Service
 * Handles all communication with Meta's WhatsApp Business Platform
 */
class WhatsAppService {
  constructor() {
    // Meta WhatsApp Cloud API configuration
    this.graphApiVersion = 'v18.0';
    this.graphApiUrl = `https://graph.facebook.com/${this.graphApiVersion}`;
    this.apiToken = process.env.WHATSAPP_API_TOKEN;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    this.businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID;
    this.appSecret = process.env.WHATSAPP_APP_SECRET;
    this.webhookVerifyToken = process.env.WEBHOOK_VERIFY_TOKEN;
    
    // Twilio configuration (alternative provider)
    this.twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
    this.twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    this.twilioFrom = process.env.TWILIO_WHATSAPP_FROM;
    
    this.provider = process.env.WHATSAPP_PROVIDER || 'meta'; // 'meta' or 'twilio'
    this.testMode = process.env.TEST_MODE === 'true' || !this.apiToken;
    
    // Log configuration status
    if (this.testMode) {
      console.log('🧪 WhatsApp Service: TEST MODE enabled (no real API calls)');
    } else {
      console.log('✅ WhatsApp Service: PRODUCTION MODE enabled');
      console.log(`   Provider: ${this.provider}`);
      console.log(`   Phone Number ID: ${this.phoneNumberId ? '✓ Configured' : '✗ Missing'}`);
      console.log(`   Business Account ID: ${this.businessAccountId ? '✓ Configured' : '✗ Missing'}`);
      console.log(`   API Token: ${this.apiToken ? '✓ Configured' : '✗ Missing'}`);
      console.log(`   App Secret: ${this.appSecret ? '✓ Configured' : '✗ Missing'}`);
      console.log(`   Webhook Token: ${this.webhookVerifyToken ? '✓ Configured' : '✗ Missing'}`);
      
      if (!this.apiToken || !this.phoneNumberId || !this.businessAccountId) {
        console.warn('⚠️  Warning: Some WhatsApp credentials are missing. Check your .env file.');
      } else {
        console.log('✅ WhatsApp API fully configured and ready!');
      }
    }
  }

  // ==========================================
  // MESSAGE SENDING
  // ==========================================

  /**
   * Send a text message
   * @param {string} to - Phone number (with country code, no +)
   * @param {string} message - Message text
   */
  async sendMessage(to, message) {
    try {
      if (this.testMode) {
        console.log('🧪 TEST MODE: Simulating message send');
        return this._simulateSend(to, message, 'text');
      }

      const phoneNumber = this.formatPhoneNumber(to);
      console.log('📱 Formatted phone number:', phoneNumber, '(from:', to, ')');
      
      if (this.provider === 'twilio') {
        return await this.sendViaTwilio(phoneNumber, message);
      }
      
      const result = await this._sendMetaMessage(phoneNumber, {
        type: 'text',
        text: { 
          preview_url: true,
          body: message 
        }
      });

      // If Meta API returned an error, return it instead of throwing
      if (!result.success) {
        return result;
      }

      return result;
    } catch (error) {
      console.error('WhatsApp send error:', error);
      return {
        success: false,
        error: `Failed to send message: ${error.message}`
      };
    }
  }

  /**
   * Send a template message
   * @param {string} to - Phone number
   * @param {string} templateName - Template name
   * @param {string} language - Language code (e.g., 'en')
   * @param {Array} components - Template components with variable values
   */
  async sendTemplateMessage(to, templateName, language = 'en', components = []) {
    try {
      if (this.testMode) {
        return this._simulateSend(to, `Template: ${templateName}`, 'template');
      }

      const phoneNumber = this.formatPhoneNumber(to);
      
      return await this._sendMetaMessage(phoneNumber, {
        type: 'template',
        template: {
          name: templateName,
          language: { code: language },
          components: components
        }
      });
    } catch (error) {
      console.error('Template send error:', error);
      throw new Error(`Failed to send template: ${error.message}`);
    }
  }

  /**
   * Send message via Meta Cloud API
   */
  async _sendMetaMessage(to, messageContent) {
    try {
      const url = `${this.graphApiUrl}/${this.phoneNumberId}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        ...messageContent
      };

      console.log('📤 Sending to Meta API:', url);
      console.log('📦 Payload:', JSON.stringify(payload, null, 2));

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Meta API response:', response.data);

      return {
        success: true,
        messageId: response.data.messages?.[0]?.id || `msg_${Date.now()}`,
        provider: 'meta',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('❌ Meta API error:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.error?.message || error.message || 'Unknown error';
      const errorCode = error.response?.data?.error?.code || error.response?.status || 'UNKNOWN';
      
      return {
        success: false,
        error: `[${errorCode}] ${errorMessage}`,
        details: error.response?.data?.error
      };
    }
  }

  /**
   * Send via Twilio WhatsApp
   */
  async sendViaTwilio(to, message) {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.twilioAccountSid}/Messages.json`;
    
    const payload = new URLSearchParams({
      From: this.twilioFrom,
      To: `whatsapp:+${to}`,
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
      provider: 'twilio',
      timestamp: new Date()
    };
  }

  /**
   * Simulate sending (test mode)
   */
  _simulateSend(to, content, type) {
    console.log(`🧪 TEST MODE: Simulating ${type} message to ${to}`);
    console.log(`   Content: ${content.substring(0, 100)}...`);
    
    return {
      success: true,
      messageId: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      provider: 'test_mode',
      testMode: true,
      timestamp: new Date()
    };
  }

  // ==========================================
  // TEMPLATE MANAGEMENT
  // ==========================================

  /**
   * Create a message template
   * @param {Object} template - Template object in Meta format
   */
  async createTemplate(template) {
    try {
      if (this.testMode) {
        console.log('🧪 TEST MODE: Simulating template creation');
        return {
          success: true,
          templateId: `test_template_${Date.now()}`,
          testMode: true
        };
      }

      const url = `${this.graphApiUrl}/${this.businessAccountId}/message_templates`;
      
      const response = await axios.post(url, template, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        templateId: response.data.id,
        status: response.data.status
      };
    } catch (error) {
      console.error('Create template error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  /**
   * Get all templates from Meta
   */
  async getTemplates() {
    try {
      if (this.testMode) {
        console.log('🧪 TEST MODE: Returning mock templates');
        return {
          success: true,
          templates: [
            {
              id: 'test_1',
              name: 'hello_world',
              status: 'APPROVED',
              category: 'UTILITY',
              language: 'en',
              components: [
                { type: 'BODY', text: 'Hello {{1}}! Welcome to our service.' }
              ]
            }
          ],
          testMode: true
        };
      }

      const url = `${this.graphApiUrl}/${this.businessAccountId}/message_templates`;
      
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`
        },
        params: {
          limit: 100
        }
      });

      return {
        success: true,
        templates: response.data.data || []
      };
    } catch (error) {
      console.error('Get templates error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  /**
   * Get template status
   * @param {string} templateName - Template name
   */
  async getTemplateStatus(templateName) {
    try {
      if (this.testMode) {
        return {
          success: true,
          template: {
            name: templateName,
            status: 'APPROVED'
          },
          testMode: true
        };
      }

      const url = `${this.graphApiUrl}/${this.businessAccountId}/message_templates`;
      
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`
        },
        params: {
          name: templateName
        }
      });

      const template = response.data.data?.[0];
      
      return {
        success: true,
        template: template || null
      };
    } catch (error) {
      console.error('Get template status error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  /**
   * Delete a template
   * @param {string} templateName - Template name
   */
  async deleteTemplate(templateName) {
    try {
      if (this.testMode) {
        console.log(`🧪 TEST MODE: Simulating template deletion: ${templateName}`);
        return { success: true, testMode: true };
      }

      const url = `${this.graphApiUrl}/${this.businessAccountId}/message_templates`;
      
      await axios.delete(url, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`
        },
        params: {
          name: templateName
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Delete template error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  // ==========================================
  // WEBHOOK HANDLING
  // ==========================================

  /**
   * Verify webhook (for Meta challenge)
   * @param {Object} query - Request query params
   */
  verifyWebhook(query) {
    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    if (mode === 'subscribe' && token === this.webhookVerifyToken) {
      console.log('✅ Webhook verified');
      return { success: true, challenge };
    }

    console.log('❌ Webhook verification failed');
    return { success: false };
  }

  /**
   * Verify webhook signature (security)
   * @param {Buffer} payload - Raw request body
   * @param {string} signature - X-Hub-Signature-256 header
   */
  verifyWebhookSignature(payload, signature) {
    if (!this.appSecret || this.testMode) {
      return true; // Skip in test mode
    }

    if (!signature) {
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', this.appSecret)
      .update(payload)
      .digest('hex');

    const providedSignature = signature.replace('sha256=', '');
    
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(providedSignature)
    );
  }

  /**
   * Process incoming webhook data
   * @param {Object} webhookData - Webhook payload
   */
  async processWebhook(webhookData) {
    const results = {
      messages: [],
      statuses: []
    };

    try {
      const entry = webhookData.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;

      if (!value) {
        return results;
      }

      // Process incoming messages
      if (value.messages) {
        for (const message of value.messages) {
          results.messages.push({
            from: message.from,
            messageId: message.id,
            timestamp: new Date(parseInt(message.timestamp) * 1000),
            type: message.type,
            text: message.text?.body,
            // Additional message types
            image: message.image,
            document: message.document,
            audio: message.audio,
            video: message.video,
            location: message.location,
            contacts: message.contacts,
            interactive: message.interactive
          });
        }
      }

      // Process status updates
      if (value.statuses) {
        console.log(`📬 Found ${value.statuses.length} status update(s) in webhook`);
        for (const status of value.statuses) {
          console.log(`   Processing status: ${JSON.stringify({
            id: status.id,
            status: status.status,
            recipient_id: status.recipient_id,
            timestamp: status.timestamp
          })}`);
          
          const statusData = {
            messageId: status.id,
            status: status.status, // sent, delivered, read, failed
            timestamp: new Date(parseInt(status.timestamp) * 1000),
            recipientId: status.recipient_id
          };

          // Handle errors
          if (status.errors) {
            statusData.error = {
              code: status.errors[0]?.code,
              title: status.errors[0]?.title,
              message: status.errors[0]?.message
            };
            console.log(`   ⚠️ Status has error: ${JSON.stringify(statusData.error)}`);
          }

          results.statuses.push(statusData);

          // Update message in database
          await this.updateMessageStatus(
            status.id,
            status.status,
            statusData.timestamp
          );
        }
      } else {
        console.log('📬 No statuses field in webhook value');
      }
    } catch (error) {
      console.error('Webhook processing error:', error);
    }

    return results;
  }

  /**
   * Update message status in database
   */
  async updateMessageStatus(messageId, status, timestamp) {
    try {
      console.log(`🔍 Looking for message with whatsappMessageId: ${messageId}`);
      
      const message = await Message.findOne({ whatsappMessageId: messageId });
      
      if (message) {
        const oldStatus = message.status;
        message.status = status;
        
        if (status === 'sent') {
          message.sentAt = timestamp;
        } else if (status === 'delivered') {
          message.deliveredAt = timestamp;
        } else if (status === 'read') {
          message.readAt = timestamp;
        } else if (status === 'failed') {
          message.status = 'failed';
        }
        
        await message.save();
        console.log(`✅ Message ${messageId} status updated: ${oldStatus} → ${status} (Contact: ${message.phoneNumber})`);
      } else {
        console.log(`⚠️ Message not found with whatsappMessageId: ${messageId}`);
        console.log(`   Searching for similar message IDs...`);
        
        // Try to find messages with similar IDs (in case of format mismatch)
        const similarMessages = await Message.find({
          whatsappMessageId: { $regex: messageId.slice(-10) } // Last 10 chars
        }).limit(5);
        
        if (similarMessages.length > 0) {
          console.log(`   Found ${similarMessages.length} messages with similar IDs:`);
          similarMessages.forEach(msg => {
            console.log(`     - ${msg.whatsappMessageId} (status: ${msg.status})`);
          });
        } else {
          console.log(`   No similar messages found. Recent messages:`);
          const recentMessages = await Message.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('whatsappMessageId status phoneNumber createdAt');
          recentMessages.forEach(msg => {
            console.log(`     - ${msg.whatsappMessageId || 'NO ID'} (status: ${msg.status}, phone: ${msg.phoneNumber})`);
          });
        }
      }
    } catch (error) {
      console.error('❌ Error updating message status:', error);
      console.error('   MessageId:', messageId);
      console.error('   Status:', status);
      console.error('   Error stack:', error.stack);
    }
  }

  // ==========================================
  // UTILITY METHODS
  // ==========================================

  /**
   * Format phone number (ensure correct format)
   */
  formatPhoneNumber(phone) {
    // Remove all non-digit characters except leading +
    let formatted = phone.replace(/[^\d+]/g, '');
    
    // Remove leading + if present
    if (formatted.startsWith('+')) {
      formatted = formatted.substring(1);
    }
    
    return formatted;
  }

  /**
   * Check if service is properly configured
   */
  isConfigured() {
    if (this.testMode) {
      return { configured: true, mode: 'test' };
    }

    if (this.provider === 'meta') {
      return {
        configured: !!(this.apiToken && this.phoneNumberId && this.businessAccountId),
        mode: 'meta',
        missing: [
          !this.apiToken && 'WHATSAPP_API_TOKEN',
          !this.phoneNumberId && 'WHATSAPP_PHONE_NUMBER_ID',
          !this.businessAccountId && 'WHATSAPP_BUSINESS_ACCOUNT_ID'
        ].filter(Boolean)
      };
    }

    if (this.provider === 'twilio') {
      return {
        configured: !!(this.twilioAccountSid && this.twilioAuthToken && this.twilioFrom),
        mode: 'twilio',
        missing: [
          !this.twilioAccountSid && 'TWILIO_ACCOUNT_SID',
          !this.twilioAuthToken && 'TWILIO_AUTH_TOKEN',
          !this.twilioFrom && 'TWILIO_WHATSAPP_FROM'
        ].filter(Boolean)
      };
    }

    return { configured: false, mode: 'unknown' };
  }

  /**
   * Get account phone numbers
   */
  async getPhoneNumbers() {
    try {
      if (this.testMode) {
        return {
          success: true,
          phoneNumbers: [
            {
              id: 'test_phone_1',
              display_phone_number: '+1 555-123-4567',
              verified_name: 'Test Business'
            }
          ],
          testMode: true
        };
      }

      const url = `${this.graphApiUrl}/${this.businessAccountId}/phone_numbers`;
      
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`
        }
      });

      return {
        success: true,
        phoneNumbers: response.data.data || []
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  /**
   * Test Meta API connection
   * Verifies that credentials are valid and API is reachable
   */
  async testConnection() {
    try {
      if (this.testMode) {
        return {
          success: true,
          connected: false,
          mode: 'test',
          message: 'Test mode enabled - no real API calls'
        };
      }

      if (!this.apiToken || !this.phoneNumberId || !this.businessAccountId) {
        return {
          success: false,
          connected: false,
          error: 'Missing required credentials',
          missing: [
            !this.apiToken && 'API Token',
            !this.phoneNumberId && 'Phone Number ID',
            !this.businessAccountId && 'Business Account ID'
          ].filter(Boolean)
        };
      }

      // Test by fetching phone number info (lightweight API call)
      const url = `${this.graphApiUrl}/${this.phoneNumberId}`;
      
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`
        },
        params: {
          fields: 'id,display_phone_number,verified_name'
        }
      });

      return {
        success: true,
        connected: true,
        mode: 'production',
        phoneNumber: response.data.display_phone_number || response.data.id,
        verifiedName: response.data.verified_name,
        message: 'Successfully connected to Meta WhatsApp API'
      };
    } catch (error) {
      const errorData = error.response?.data?.error || {};
      const errorCode = errorData.code;
      const errorMessage = errorData.message || error.message;
      
      // Detect specific credential errors
      let userFriendlyMessage = 'Failed to connect to Meta WhatsApp API.';
      let hint = '';
      
      if (errorCode === 190 || errorMessage.includes('Invalid OAuth') || errorMessage.includes('access token')) {
        userFriendlyMessage = '❌ Invalid Access Token';
        hint = 'Your WHATSAPP_API_TOKEN is incorrect or expired. Please check your .env file and get a new token from Meta.';
      } else if (errorCode === 100 || errorMessage.includes('Invalid phone number') || errorMessage.includes('phone_number_id')) {
        userFriendlyMessage = '❌ Invalid Phone Number ID';
        hint = 'Your WHATSAPP_PHONE_NUMBER_ID is incorrect. Please check your .env file and verify the Phone Number ID from Meta dashboard.';
      } else if (errorCode === 100 || errorMessage.includes('business_account') || errorMessage.includes('Business Account')) {
        userFriendlyMessage = '❌ Invalid Business Account ID';
        hint = 'Your WHATSAPP_BUSINESS_ACCOUNT_ID is incorrect. Please check your .env file and verify the Business Account ID from Meta dashboard.';
      } else if (errorCode === 803 || errorMessage.includes('permission') || errorMessage.includes('Permission')) {
        userFriendlyMessage = '❌ Insufficient Permissions';
        hint = 'Your access token does not have the required permissions. Generate a new token with whatsapp_business_messaging and whatsapp_business_management permissions.';
      } else if (errorCode === 10 || errorMessage.includes('rate limit')) {
        userFriendlyMessage = '⚠️ Rate Limit Exceeded';
        hint = 'Too many API requests. Please wait a few minutes and try again.';
      } else {
        userFriendlyMessage = '❌ Connection Failed';
        hint = `Error: ${errorMessage}. Please verify all credentials in your .env file are correct.`;
      }
      
      return {
        success: false,
        connected: false,
        error: errorMessage,
        errorCode: errorCode,
        errorType: errorData.type,
        message: userFriendlyMessage,
        hint: hint,
        troubleshooting: [
          '1. Verify WHATSAPP_API_TOKEN is correct and not expired',
          '2. Check WHATSAPP_PHONE_NUMBER_ID matches your Meta dashboard',
          '3. Verify WHATSAPP_BUSINESS_ACCOUNT_ID is correct',
          '4. Ensure TEST_MODE=false in .env file',
          '5. Restart server after changing .env file'
        ]
      };
    }
  }
}

module.exports = new WhatsAppService();
