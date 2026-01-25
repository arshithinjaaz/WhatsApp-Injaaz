/**
 * Message Worker - Processes broadcast messages from the queue
 * Run separately: npm run worker
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Bull = require('bull');

// Import models and services
const Broadcast = require('../models/Broadcast');
const Contact = require('../models/Contact');
const Message = require('../models/Message');
const Template = require('../models/Template');
const whatsappService = require('../services/whatsappService');

// Redis configuration
const redisConfig = process.env.REDIS_URL || {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null
};

// Initialize queues
const broadcastQueue = new Bull('broadcast-messages', { redis: redisConfig });
const scheduledQueue = new Bull('scheduled-broadcasts', { redis: redisConfig });

// Connect to MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-injaaz';
    await mongoose.connect(mongoURI);
    console.log('✅ Worker connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * Process broadcast messages
 */
broadcastQueue.process(async (job) => {
  const { broadcastId, recipients, templateId, templateVariables, message, userId, delayBetweenMessages } = job.data;
  
  console.log(`\n📤 Processing broadcast ${broadcastId}`);
  console.log(`   Recipients: ${recipients.length}`);
  
  let sentCount = 0;
  let failedCount = 0;
  let deliveredCount = 0;

  // Get template if specified
  let template = null;
  if (templateId) {
    template = await Template.findById(templateId);
  }

  // Update broadcast status to sending
  await Broadcast.findByIdAndUpdate(broadcastId, {
    status: 'sending',
    startedAt: new Date()
  });

  // Process each recipient
  for (let i = 0; i < recipients.length; i++) {
    const recipientId = recipients[i];
    
    try {
      // Get contact details
      const contact = await Contact.findById(recipientId);
      if (!contact) {
        console.log(`   ⚠️ Contact ${recipientId} not found, skipping`);
        failedCount++;
        continue;
      }

      // Check if contact has opted out
      if (contact.optedOut) {
        console.log(`   ⚠️ Contact ${contact.phoneNumber} opted out, skipping`);
        failedCount++;
        continue;
      }

      let result;
      let finalMessage;

      if (template) {
        // Build template components
        const components = buildTemplateComponents(template, templateVariables, contact);
        
        result = await whatsappService.sendTemplateMessage(
          contact.phoneNumber,
          template.name,
          template.language,
          components
        );

        finalMessage = template.components?.body?.text || 'Template message';
      } else {
        result = await whatsappService.sendMessage(contact.phoneNumber, message);
        finalMessage = message;
      }

      // Create message record
      await Message.create({
        contact: contact._id,
        phoneNumber: contact.phoneNumber,
        message: finalMessage,
        type: 'broadcast',
        status: 'sent',
        whatsappMessageId: result.messageId,
        broadcastId,
        sentAt: new Date(),
        createdBy: userId
      });

      sentCount++;

      // Update progress
      const progress = Math.round(((i + 1) / recipients.length) * 100);
      job.progress(progress);

      await Broadcast.findByIdAndUpdate(broadcastId, { sentCount });

      // Update template stats
      if (template) {
        await Template.findByIdAndUpdate(template._id, {
          $inc: { 'stats.sent': 1 },
          'stats.lastUsed': new Date()
        });
      }

      // Rate limiting delay
      if (i < recipients.length - 1) {
        await sleep(delayBetweenMessages || 100);
      }

    } catch (error) {
      console.error(`   ❌ Failed to send to recipient ${recipientId}:`, error.message);
      
      const contact = await Contact.findById(recipientId);
      if (contact) {
        await Message.create({
          contact: contact._id,
          phoneNumber: contact.phoneNumber,
          message: message || template?.components?.body?.text || 'Failed',
          type: 'broadcast',
          status: 'failed',
          error: error.message,
          broadcastId,
          createdBy: userId
        });

        if (template) {
          await Template.findByIdAndUpdate(template._id, {
            $inc: { 'stats.failed': 1 }
          });
        }
      }

      failedCount++;
      await Broadcast.findByIdAndUpdate(broadcastId, { failedCount });
    }
  }

  // Update broadcast as completed
  await Broadcast.findByIdAndUpdate(broadcastId, {
    status: 'completed',
    sentCount,
    failedCount,
    deliveredCount,
    completedAt: new Date()
  });

  console.log(`\n✅ Broadcast ${broadcastId} completed`);
  console.log(`   Sent: ${sentCount}, Failed: ${failedCount}`);

  return { sentCount, failedCount };
});

/**
 * Process scheduled broadcasts
 */
scheduledQueue.process(async (job) => {
  const { broadcastId } = job.data;
  
  console.log(`\n⏰ Processing scheduled broadcast ${broadcastId}`);

  // Get broadcast details
  const broadcast = await Broadcast.findById(broadcastId)
    .populate('recipients')
    .populate('template');

  if (!broadcast) {
    throw new Error(`Broadcast ${broadcastId} not found`);
  }

  if (broadcast.status === 'cancelled') {
    console.log(`   Broadcast was cancelled, skipping`);
    return { skipped: true };
  }

  // Add to broadcast queue for processing
  const recipients = broadcast.recipients.map(r => r._id);
  
  await broadcastQueue.add({
    broadcastId: broadcast._id.toString(),
    recipients,
    templateId: broadcast.template?._id?.toString(),
    templateVariables: broadcast.templateVariables,
    message: broadcast.message,
    userId: broadcast.createdBy.toString(),
    delayBetweenMessages: 100
  });

  console.log(`   ✓ Scheduled broadcast queued for immediate processing`);
  return { queued: true };
});

/**
 * Build template components with variable values
 */
function buildTemplateComponents(template, variables = {}, contact) {
  const components = [];

  if (template.components?.body?.variables?.length > 0) {
    const bodyParams = template.components.body.variables.map((v, index) => {
      let value = variables?.[v.index] || variables?.[index + 1];
      
      if (!value) {
        if (v.index === 1 && contact.name) {
          value = contact.name.split(' ')[0];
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

  return components;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Event handlers
broadcastQueue.on('completed', (job, result) => {
  console.log(`✓ Job ${job.id} completed:`, result);
});

broadcastQueue.on('failed', (job, error) => {
  console.error(`✗ Job ${job.id} failed:`, error.message);
});

broadcastQueue.on('progress', (job, progress) => {
  console.log(`  Job ${job.id}: ${progress}% complete`);
});

scheduledQueue.on('completed', (job, result) => {
  console.log(`✓ Scheduled job ${job.id} completed`);
});

// Graceful shutdown
const shutdown = async () => {
  console.log('\n🛑 Shutting down worker...');
  await broadcastQueue.close();
  await scheduledQueue.close();
  await mongoose.connection.close();
  console.log('✓ Worker shutdown complete');
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start worker
const start = async () => {
  console.log('🚀 Starting Message Worker...');
  console.log(`   Redis: ${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`);
  
  await connectDB();
  
  console.log('✅ Worker is running and waiting for jobs...\n');
};

start().catch(error => {
  console.error('Failed to start worker:', error);
  process.exit(1);
});
