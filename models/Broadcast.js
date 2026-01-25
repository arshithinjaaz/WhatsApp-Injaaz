const mongoose = require('mongoose');

const broadcastSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  // Direct message (for test mode or within 24hr window)
  message: {
    type: String
  },
  // Template reference (recommended for production)
  template: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template'
  },
  templateName: {
    type: String
  },
  // Template variables for personalization
  templateVariables: {
    type: Map,
    of: String
  },
  recipients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact'
  }],
  tags: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag'
  }],
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sending', 'paused', 'completed', 'failed', 'cancelled'],
    default: 'draft'
  },
  totalRecipients: {
    type: Number,
    default: 0
  },
  sentCount: {
    type: Number,
    default: 0
  },
  deliveredCount: {
    type: Number,
    default: 0
  },
  failedCount: {
    type: Number,
    default: 0
  },
  scheduledAt: {
    type: Date
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  // For pausing/resuming
  pausedAt: {
    type: Date
  },
  resumedAt: {
    type: Date
  },
  // Track read count
  readCount: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes
broadcastSchema.index({ status: 1 });
broadcastSchema.index({ createdBy: 1 });
broadcastSchema.index({ createdAt: -1 });
broadcastSchema.index({ scheduledAt: 1, status: 1 });

// Virtual for delivery rate
broadcastSchema.virtual('deliveryRate').get(function() {
  if (this.sentCount === 0) return 0;
  return ((this.deliveredCount / this.sentCount) * 100).toFixed(1);
});

// Virtual for read rate
broadcastSchema.virtual('readRate').get(function() {
  if (this.deliveredCount === 0) return 0;
  return ((this.readCount / this.deliveredCount) * 100).toFixed(1);
});

// Include virtuals in JSON
broadcastSchema.set('toJSON', { virtuals: true });
broadcastSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Broadcast', broadcastSchema);
