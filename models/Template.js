const mongoose = require('mongoose');

/**
 * WhatsApp Message Template Schema
 * Templates are required by WhatsApp for outbound messaging (outside 24hr window)
 * They must be approved by Meta before use
 */
const templateSchema = new mongoose.Schema({
  // Template identification
  name: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^[a-z0-9_]+$/, 'Template name can only contain lowercase letters, numbers, and underscores']
  },
  
  // Meta's template ID (returned after submission)
  metaTemplateId: {
    type: String,
    sparse: true
  },

  // Template category (required by WhatsApp)
  category: {
    type: String,
    enum: ['MARKETING', 'UTILITY', 'AUTHENTICATION'],
    required: true
  },

  // Language code (e.g., 'en', 'en_US', 'ar', 'hi')
  language: {
    type: String,
    required: true,
    default: 'en'
  },

  // Template status from Meta
  status: {
    type: String,
    enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'PAUSED', 'DISABLED'],
    default: 'DRAFT'
  },

  // Rejection reason (if rejected by Meta)
  rejectionReason: {
    type: String
  },

  // Template components
  components: {
    // Header (optional) - text, image, video, or document
    header: {
      type: {
        type: String,
        enum: ['NONE', 'TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT'],
        default: 'NONE'
      },
      text: String, // For TEXT type, can include 1 variable {{1}}
      example: String // Example value for variable
    },

    // Body (required) - main message content
    body: {
      text: {
        type: String,
        required: true
      },
      // Variables in body ({{1}}, {{2}}, etc.)
      variables: [{
        index: Number,
        example: String
      }]
    },

    // Footer (optional) - small text at bottom
    footer: {
      text: {
        type: String,
        maxlength: 60
      }
    },

    // Buttons (optional)
    buttons: [{
      type: {
        type: String,
        enum: ['QUICK_REPLY', 'URL', 'PHONE_NUMBER', 'COPY_CODE'],
        required: true
      },
      text: {
        type: String,
        required: true,
        maxlength: 25
      },
      // For URL buttons
      url: String,
      // For PHONE_NUMBER buttons
      phoneNumber: String,
      // For COPY_CODE buttons
      example: String
    }]
  },

  // Usage statistics
  stats: {
    sent: { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    read: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    lastUsed: Date
  },

  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Sync info
  lastSyncedAt: Date,
  syncedFromMeta: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
templateSchema.index({ name: 1, language: 1 }, { unique: true });
templateSchema.index({ status: 1 });
templateSchema.index({ category: 1 });
templateSchema.index({ createdBy: 1 });

// Virtual for full template preview
templateSchema.virtual('preview').get(function() {
  let preview = '';
  
  if (this.components.header?.text) {
    preview += `[Header] ${this.components.header.text}\n\n`;
  }
  
  preview += this.components.body.text;
  
  if (this.components.footer?.text) {
    preview += `\n\n[Footer] ${this.components.footer.text}`;
  }
  
  return preview;
});

// Method to replace variables with actual values
templateSchema.methods.renderBody = function(variables = {}) {
  let text = this.components.body.text;
  
  // Replace {{1}}, {{2}}, etc. with provided values
  Object.keys(variables).forEach(key => {
    const placeholder = `{{${key}}}`;
    text = text.replace(new RegExp(placeholder, 'g'), variables[key]);
  });
  
  return text;
};

// Method to format for Meta API submission
templateSchema.methods.toMetaFormat = function() {
  const metaTemplate = {
    name: this.name,
    category: this.category,
    language: this.language,
    components: []
  };

  // Add header component
  if (this.components.header?.type && this.components.header.type !== 'NONE') {
    const headerComponent = {
      type: 'HEADER',
      format: this.components.header.type
    };
    
    if (this.components.header.type === 'TEXT') {
      headerComponent.text = this.components.header.text;
      if (this.components.header.example) {
        headerComponent.example = {
          header_text: [this.components.header.example]
        };
      }
    }
    
    metaTemplate.components.push(headerComponent);
  }

  // Add body component
  const bodyComponent = {
    type: 'BODY',
    text: this.components.body.text
  };
  
  if (this.components.body.variables?.length > 0) {
    bodyComponent.example = {
      body_text: [this.components.body.variables.map(v => v.example)]
    };
  }
  
  metaTemplate.components.push(bodyComponent);

  // Add footer component
  if (this.components.footer?.text) {
    metaTemplate.components.push({
      type: 'FOOTER',
      text: this.components.footer.text
    });
  }

  // Add buttons
  if (this.components.buttons?.length > 0) {
    const buttonsComponent = {
      type: 'BUTTONS',
      buttons: this.components.buttons.map(btn => {
        const button = { type: btn.type, text: btn.text };
        
        if (btn.type === 'URL') {
          button.url = btn.url;
        } else if (btn.type === 'PHONE_NUMBER') {
          button.phone_number = btn.phoneNumber;
        }
        
        return button;
      })
    };
    
    metaTemplate.components.push(buttonsComponent);
  }

  return metaTemplate;
};

// Ensure virtuals are included in JSON
templateSchema.set('toJSON', { virtuals: true });
templateSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Template', templateSchema);
