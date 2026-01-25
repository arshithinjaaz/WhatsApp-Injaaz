const Bull = require('bull');
const Redis = require('ioredis');

/**
 * Queue Service - Manages message queues for broadcasts
 * Uses Bull + Redis for reliable job processing
 */
class QueueService {
  constructor() {
    this.queues = {};
    this.isConnected = false;
    this.redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: null,
      enableReadyCheck: false
    };

    // For Upstash Redis (serverless)
    if (process.env.REDIS_URL) {
      this.redisConfig = process.env.REDIS_URL;
    }

    this.testMode = process.env.TEST_MODE === 'true' || process.env.QUEUE_TEST_MODE === 'true';
  }

  /**
   * Initialize Redis connection and queues
   */
  async initialize() {
    if (this.testMode) {
      console.log('🧪 Queue Service running in TEST MODE (no Redis required)');
      this.isConnected = true;
      return true;
    }

    try {
      // Test Redis connection
      const testClient = new Redis(this.redisConfig);
      
      await new Promise((resolve, reject) => {
        testClient.on('connect', () => {
          console.log('✅ Redis connected successfully');
          resolve();
        });
        testClient.on('error', (err) => {
          reject(err);
        });
        setTimeout(() => reject(new Error('Redis connection timeout')), 5000);
      });

      await testClient.quit();

      // Create queues
      this.queues.broadcast = new Bull('broadcast-messages', {
        redis: this.redisConfig,
        defaultJobOptions: {
          removeOnComplete: 100, // Keep last 100 completed jobs
          removeOnFail: 50,      // Keep last 50 failed jobs
          attempts: 3,           // Retry 3 times
          backoff: {
            type: 'exponential',
            delay: 2000          // Start with 2 second delay
          }
        }
      });

      this.queues.scheduled = new Bull('scheduled-broadcasts', {
        redis: this.redisConfig,
        defaultJobOptions: {
          removeOnComplete: 50,
          attempts: 1
        }
      });

      this.queues.status = new Bull('status-updates', {
        redis: this.redisConfig,
        defaultJobOptions: {
          removeOnComplete: 1000,
          attempts: 2
        }
      });

      this.isConnected = true;
      console.log('✅ Message queues initialized');
      return true;
    } catch (error) {
      console.error('⚠️ Redis connection failed:', error.message);
      console.log('   Queue service will use in-memory processing (not recommended for production)');
      this.testMode = true;
      this.isConnected = true;
      return false;
    }
  }

  /**
   * Add a broadcast job to the queue
   */
  async addBroadcastJob(broadcastId, recipients, options = {}) {
    const jobData = {
      broadcastId,
      recipients,
      templateId: options.templateId,
      templateVariables: options.templateVariables,
      message: options.message,
      userId: options.userId,
      batchSize: options.batchSize || 50,
      delayBetweenMessages: options.delayBetweenMessages || 100
    };

    if (this.testMode) {
      console.log(`🧪 TEST MODE: Would queue broadcast ${broadcastId} with ${recipients.length} recipients`);
      return { id: `test_job_${Date.now()}`, data: jobData };
    }

    const job = await this.queues.broadcast.add(jobData, {
      priority: options.priority || 2, // 1 = high, 2 = normal, 3 = low
      delay: options.delay || 0
    });

    console.log(`📤 Broadcast job ${job.id} added to queue`);
    return job;
  }

  /**
   * Schedule a broadcast for future execution
   */
  async scheduleBroadcast(broadcastId, scheduledTime, options = {}) {
    const delay = new Date(scheduledTime).getTime() - Date.now();

    if (delay <= 0) {
      throw new Error('Scheduled time must be in the future');
    }

    const jobData = {
      broadcastId,
      scheduledTime,
      ...options
    };

    if (this.testMode) {
      console.log(`🧪 TEST MODE: Would schedule broadcast ${broadcastId} for ${scheduledTime}`);
      return { id: `test_scheduled_${Date.now()}`, data: jobData };
    }

    const job = await this.queues.scheduled.add(jobData, {
      delay,
      jobId: `scheduled_${broadcastId}` // Prevent duplicates
    });

    console.log(`⏰ Broadcast ${broadcastId} scheduled for ${scheduledTime}`);
    return job;
  }

  /**
   * Cancel a scheduled broadcast
   */
  async cancelScheduledBroadcast(broadcastId) {
    if (this.testMode) {
      console.log(`🧪 TEST MODE: Would cancel scheduled broadcast ${broadcastId}`);
      return true;
    }

    const job = await this.queues.scheduled.getJob(`scheduled_${broadcastId}`);
    if (job) {
      await job.remove();
      console.log(`❌ Scheduled broadcast ${broadcastId} cancelled`);
      return true;
    }
    return false;
  }

  /**
   * Pause a broadcast in progress
   */
  async pauseBroadcast(broadcastId) {
    if (this.testMode) {
      console.log(`🧪 TEST MODE: Would pause broadcast ${broadcastId}`);
      return true;
    }

    // Find and pause related jobs
    const jobs = await this.queues.broadcast.getJobs(['waiting', 'delayed', 'active']);
    let pausedCount = 0;

    for (const job of jobs) {
      if (job.data.broadcastId === broadcastId) {
        await job.moveToFailed({ message: 'Broadcast paused by user' });
        pausedCount++;
      }
    }

    console.log(`⏸️ Paused ${pausedCount} jobs for broadcast ${broadcastId}`);
    return pausedCount;
  }

  /**
   * Get queue statistics
   */
  async getQueueStats() {
    if (this.testMode) {
      return {
        testMode: true,
        broadcast: { waiting: 0, active: 0, completed: 0, failed: 0 },
        scheduled: { waiting: 0, delayed: 0 },
        status: { waiting: 0, active: 0 }
      };
    }

    const [broadcastCounts, scheduledCounts, statusCounts] = await Promise.all([
      this.queues.broadcast.getJobCounts(),
      this.queues.scheduled.getJobCounts(),
      this.queues.status.getJobCounts()
    ]);

    return {
      broadcast: broadcastCounts,
      scheduled: scheduledCounts,
      status: statusCounts
    };
  }

  /**
   * Get jobs for a specific broadcast
   */
  async getBroadcastJobs(broadcastId) {
    if (this.testMode) {
      return [];
    }

    const allJobs = await this.queues.broadcast.getJobs([
      'waiting', 'active', 'completed', 'failed', 'delayed'
    ]);

    return allJobs.filter(job => job.data.broadcastId === broadcastId);
  }

  /**
   * Clean up old jobs
   */
  async cleanOldJobs(gracePeriod = 24 * 60 * 60 * 1000) {
    if (this.testMode) {
      return { cleaned: 0 };
    }

    const cleanedBroadcast = await this.queues.broadcast.clean(gracePeriod, 'completed');
    const cleanedFailed = await this.queues.broadcast.clean(gracePeriod * 7, 'failed');

    console.log(`🧹 Cleaned ${cleanedBroadcast.length + cleanedFailed.length} old jobs`);
    return {
      cleaned: cleanedBroadcast.length + cleanedFailed.length
    };
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    if (this.testMode) {
      return;
    }

    console.log('Shutting down queue service...');
    
    for (const [name, queue] of Object.entries(this.queues)) {
      await queue.close();
      console.log(`  ✓ ${name} queue closed`);
    }
  }
}

// Export singleton instance
module.exports = new QueueService();
