const cron = require('node-cron');
const Broadcast = require('../models/Broadcast');
const queueService = require('./queueService');

/**
 * Scheduler Service - Handles scheduled broadcasts and recurring tasks
 */
class SchedulerService {
  constructor() {
    this.jobs = new Map();
    this.isRunning = false;
  }

  /**
   * Start the scheduler
   */
  start() {
    if (this.isRunning) {
      return;
    }

    console.log('⏰ Starting Scheduler Service...');

    // Check for scheduled broadcasts every minute
    this.jobs.set('checkScheduled', cron.schedule('* * * * *', async () => {
      await this.processScheduledBroadcasts();
    }));

    // Clean up completed broadcasts daily at 3 AM
    this.jobs.set('cleanup', cron.schedule('0 3 * * *', async () => {
      await this.cleanupOldData();
    }));

    // Queue health check every 5 minutes
    this.jobs.set('healthCheck', cron.schedule('*/5 * * * *', async () => {
      await this.healthCheck();
    }));

    this.isRunning = true;
    console.log('✅ Scheduler Service started');
  }

  /**
   * Stop the scheduler
   */
  stop() {
    for (const [name, job] of this.jobs) {
      job.stop();
      console.log(`  ✓ Stopped job: ${name}`);
    }
    this.jobs.clear();
    this.isRunning = false;
    console.log('🛑 Scheduler Service stopped');
  }

  /**
   * Process broadcasts that are scheduled to run now
   */
  async processScheduledBroadcasts() {
    try {
      const now = new Date();

      // Find broadcasts that are scheduled and due
      const dueBroadcasts = await Broadcast.find({
        status: 'scheduled',
        scheduledAt: { $lte: now }
      }).populate('recipients');

      if (dueBroadcasts.length === 0) {
        return;
      }

      console.log(`\n⏰ Found ${dueBroadcasts.length} scheduled broadcast(s) to process`);

      for (const broadcast of dueBroadcasts) {
        try {
          console.log(`   Processing: ${broadcast.name}`);

          // Update status to prevent re-processing
          await Broadcast.findByIdAndUpdate(broadcast._id, {
            status: 'sending',
            startedAt: now
          });

          // Get recipient IDs
          const recipientIds = broadcast.recipients.map(r => r._id.toString());

          // Add to queue
          await queueService.addBroadcastJob(
            broadcast._id.toString(),
            recipientIds,
            {
              templateId: broadcast.template?.toString(),
              templateVariables: broadcast.templateVariables,
              message: broadcast.message,
              userId: broadcast.createdBy.toString()
            }
          );

          console.log(`   ✓ ${broadcast.name} queued for processing`);
        } catch (error) {
          console.error(`   ✗ Failed to process ${broadcast.name}:`, error.message);
          
          await Broadcast.findByIdAndUpdate(broadcast._id, {
            status: 'failed',
            error: error.message
          });
        }
      }
    } catch (error) {
      console.error('Scheduler error:', error.message);
    }
  }

  /**
   * Clean up old data
   */
  async cleanupOldData() {
    try {
      console.log('\n🧹 Running scheduled cleanup...');

      // Clean old queue jobs
      await queueService.cleanOldJobs();

      // Could add: clean old messages, archive old broadcasts, etc.

      console.log('✓ Cleanup completed');
    } catch (error) {
      console.error('Cleanup error:', error.message);
    }
  }

  /**
   * Health check for queue service
   */
  async healthCheck() {
    try {
      const stats = await queueService.getQueueStats();
      
      // Log warning if queues are backing up
      if (stats.broadcast?.waiting > 100) {
        console.warn(`⚠️ Broadcast queue backing up: ${stats.broadcast.waiting} waiting jobs`);
      }

      if (stats.broadcast?.failed > 10) {
        console.warn(`⚠️ High failure rate: ${stats.broadcast.failed} failed jobs`);
      }
    } catch (error) {
      console.error('Health check failed:', error.message);
    }
  }

  /**
   * Schedule a broadcast
   */
  async scheduleBroadcast(broadcastId, scheduledAt) {
    const broadcast = await Broadcast.findById(broadcastId);
    
    if (!broadcast) {
      throw new Error('Broadcast not found');
    }

    const scheduledTime = new Date(scheduledAt);
    
    if (scheduledTime <= new Date()) {
      throw new Error('Scheduled time must be in the future');
    }

    // Update broadcast with scheduled time
    await Broadcast.findByIdAndUpdate(broadcastId, {
      status: 'scheduled',
      scheduledAt: scheduledTime
    });

    // If Redis is available, also add to queue for backup
    if (queueService.isConnected && !queueService.testMode) {
      await queueService.scheduleBroadcast(broadcastId, scheduledTime);
    }

    console.log(`⏰ Broadcast ${broadcastId} scheduled for ${scheduledTime}`);
    return { scheduledAt: scheduledTime };
  }

  /**
   * Cancel a scheduled broadcast
   */
  async cancelScheduledBroadcast(broadcastId) {
    const broadcast = await Broadcast.findById(broadcastId);
    
    if (!broadcast) {
      throw new Error('Broadcast not found');
    }

    if (broadcast.status !== 'scheduled') {
      throw new Error('Broadcast is not scheduled');
    }

    await Broadcast.findByIdAndUpdate(broadcastId, {
      status: 'cancelled',
      scheduledAt: null
    });

    // Also cancel from queue if applicable
    await queueService.cancelScheduledBroadcast(broadcastId);

    console.log(`❌ Scheduled broadcast ${broadcastId} cancelled`);
    return { cancelled: true };
  }

  /**
   * Get upcoming scheduled broadcasts
   */
  async getUpcomingScheduled(userId, limit = 10) {
    return Broadcast.find({
      createdBy: userId,
      status: 'scheduled',
      scheduledAt: { $gt: new Date() }
    })
      .sort({ scheduledAt: 1 })
      .limit(limit)
      .populate('template', 'name')
      .select('name scheduledAt totalRecipients template');
  }
}

module.exports = new SchedulerService();
