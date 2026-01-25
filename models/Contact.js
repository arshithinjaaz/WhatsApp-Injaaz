const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  tags: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  // Opt-out / Consent management
  optedOut: {
    type: Boolean,
    default: false
  },
  optedOutAt: {
    type: Date
  },
  optedOutReason: {
    type: String,
    enum: ['user_request', 'stop_keyword', 'bounce', 'spam_report', 'manual'],
  },
  consentGiven: {
    type: Boolean,
    default: false
  },
  consentGivenAt: {
    type: Date
  },
  consentSource: {
    type: String // e.g., 'website_form', 'import', 'manual'
  },
  // Source tracking
  source: {
    type: String,
    enum: ['manual', 'import', 'api', 'whatsapp_incoming', 'website'],
    default: 'manual'
  },
  // Last interaction
  lastMessageAt: {
    type: Date
  },
  lastMessageType: {
    type: String,
    enum: ['inbound', 'outbound']
  },
  totalMessagesSent: {
    type: Number,
    default: 0
  },
  totalMessagesReceived: {
    type: Number,
    default: 0
  },
  metadata: {
    type: Map,
    of: String,
    default: {}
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
contactSchema.index({ phoneNumber: 1, createdBy: 1 }, { unique: true });
contactSchema.index({ tags: 1 });
contactSchema.index({ createdBy: 1 });
contactSchema.index({ optedOut: 1 });
contactSchema.index({ lastMessageAt: -1 });

// Method to opt out contact
contactSchema.methods.optOut = async function(reason = 'user_request') {
  this.optedOut = true;
  this.optedOutAt = new Date();
  this.optedOutReason = reason;
  this.isActive = false;
  await this.save();
};

// Method to opt back in
contactSchema.methods.optIn = async function(source = 'manual') {
  this.optedOut = false;
  this.optedOutAt = null;
  this.optedOutReason = null;
  this.isActive = true;
  this.consentGiven = true;
  this.consentGivenAt = new Date();
  this.consentSource = source;
  await this.save();
};

// Static method to find active contacts (not opted out)
contactSchema.statics.findActive = function(query = {}) {
  return this.find({ ...query, optedOut: { $ne: true }, isActive: true });
};

module.exports = mongoose.model('Contact', contactSchema);
