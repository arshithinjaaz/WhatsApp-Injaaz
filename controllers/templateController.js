const Template = require('../models/Template');
const whatsappService = require('../services/whatsappService');

/**
 * Get all templates
 */
exports.getTemplates = async (req, res) => {
  try {
    const { status, category, search, page = 1, limit = 20 } = req.query;
    
    // Admin can see all templates, regular users only see their own
    const query = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    
    if (status) {
      query.status = status;
    }
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [templates, total] = await Promise.all([
      Template.find(query)
        .populate('createdBy', 'username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Template.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: templates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get single template
 */
exports.getTemplate = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    // Admin can access any template, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const template = await Template.findOne(query).populate('createdBy', 'username email');

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Create a new template (draft)
 */
exports.createTemplate = async (req, res) => {
  try {
    const { name, category, language, components } = req.body;

    // Validate required fields
    if (!name || !category || !components?.body?.text) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, and body text are required'
      });
    }

    // Check if template name already exists for this user
    const existingTemplate = await Template.findOne({
      name: name.toLowerCase(),
      language: language || 'en',
      createdBy: req.user._id
    });

    if (existingTemplate) {
      return res.status(400).json({
        success: false,
        message: 'A template with this name and language already exists'
      });
    }

    // Extract variables from body text
    const variableMatches = components.body.text.match(/\{\{(\d+)\}\}/g) || [];
    const variables = variableMatches.map((match, index) => ({
      index: parseInt(match.replace(/[{}]/g, '')),
      example: components.body.variables?.[index]?.example || `Variable ${index + 1}`
    }));

    const template = await Template.create({
      name: name.toLowerCase(),
      category,
      language: language || 'en',
      status: 'DRAFT',
      components: {
        header: components.header || { type: 'NONE' },
        body: {
          text: components.body.text,
          variables
        },
        footer: components.footer || {},
        buttons: components.buttons || []
      },
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: template,
      message: 'Template created as draft. Submit to Meta for approval.'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A template with this name already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Update a template (only drafts can be edited)
 */
exports.updateTemplate = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    // Admin can edit any template, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const template = await Template.findOne(query);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    // Only allow editing drafts or rejected templates
    if (!['DRAFT', 'REJECTED'].includes(template.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only draft or rejected templates can be edited'
      });
    }

    const { name, category, language, components } = req.body;

    if (name) template.name = name.toLowerCase();
    if (category) template.category = category;
    if (language) template.language = language;
    
    if (components) {
      if (components.header) template.components.header = components.header;
      if (components.body) {
        // Re-extract variables
        const variableMatches = components.body.text.match(/\{\{(\d+)\}\}/g) || [];
        template.components.body = {
          text: components.body.text,
          variables: variableMatches.map((match, index) => ({
            index: parseInt(match.replace(/[{}]/g, '')),
            example: components.body.variables?.[index]?.example || `Variable ${index + 1}`
          }))
        };
      }
      if (components.footer) template.components.footer = components.footer;
      if (components.buttons) template.components.buttons = components.buttons;
    }

    // Reset status if it was rejected
    if (template.status === 'REJECTED') {
      template.status = 'DRAFT';
      template.rejectionReason = null;
    }

    await template.save();

    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Delete a template
 */
exports.deleteTemplate = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    // Admin can delete any template, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const template = await Template.findOne(query);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    // If template is approved on Meta, delete it there too
    if (template.status === 'APPROVED' && template.metaTemplateId) {
      try {
        await whatsappService.deleteTemplate(template.name);
      } catch (error) {
        console.error('Failed to delete template from Meta:', error.message);
        // Continue with local deletion even if Meta deletion fails
      }
    }

    await template.deleteOne();

    res.json({
      success: true,
      message: 'Template deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Submit template to Meta for approval
 */
exports.submitTemplate = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    // Admin can submit any template, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const template = await Template.findOne(query);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (!['DRAFT', 'REJECTED'].includes(template.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only draft or rejected templates can be submitted'
      });
    }

    // Submit to Meta
    const result = await whatsappService.createTemplate(template.toMetaFormat());

    if (result.success) {
      template.status = 'PENDING';
      template.metaTemplateId = result.templateId;
      template.lastSyncedAt = new Date();
      await template.save();

      res.json({
        success: true,
        data: template,
        message: 'Template submitted for approval. This usually takes a few minutes to a few hours.'
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to submit template'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Sync templates from Meta
 */
exports.syncTemplates = async (req, res) => {
  try {
    const result = await whatsappService.getTemplates();

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error || 'Failed to fetch templates from Meta'
      });
    }

    const syncedTemplates = [];
    const metaTemplates = result.templates || [];

    for (const metaTemplate of metaTemplates) {
      // Find or create local template
      let template = await Template.findOne({
        name: metaTemplate.name,
        language: metaTemplate.language
      });

      if (template) {
        // Update existing template
        template.status = metaTemplate.status;
        template.metaTemplateId = metaTemplate.id;
        template.lastSyncedAt = new Date();
        template.syncedFromMeta = true;
        
        if (metaTemplate.rejected_reason) {
          template.rejectionReason = metaTemplate.rejected_reason;
        }
      } else {
        // Create new template from Meta
        template = new Template({
          name: metaTemplate.name,
          category: metaTemplate.category,
          language: metaTemplate.language,
          status: metaTemplate.status,
          metaTemplateId: metaTemplate.id,
          components: parseMetaComponents(metaTemplate.components),
          createdBy: req.user._id,
          lastSyncedAt: new Date(),
          syncedFromMeta: true
        });
      }

      await template.save();
      syncedTemplates.push(template);
    }

    res.json({
      success: true,
      data: syncedTemplates,
      message: `Synced ${syncedTemplates.length} templates from Meta`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get template status from Meta
 */
exports.checkTemplateStatus = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    // Admin can check any template, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const template = await Template.findOne(query);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (!template.metaTemplateId) {
      return res.status(400).json({
        success: false,
        message: 'Template has not been submitted to Meta'
      });
    }

    const result = await whatsappService.getTemplateStatus(template.name);

    if (result.success && result.template) {
      const oldStatus = template.status;
      template.status = result.template.status;
      template.lastSyncedAt = new Date();
      
      if (result.template.rejected_reason) {
        template.rejectionReason = result.template.rejected_reason;
      }

      await template.save();

      res.json({
        success: true,
        data: template,
        statusChanged: oldStatus !== template.status
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to check template status'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Helper: Parse Meta components to local format
 */
function parseMetaComponents(metaComponents = []) {
  const components = {
    header: { type: 'NONE' },
    body: { text: '', variables: [] },
    footer: {},
    buttons: []
  };

  for (const component of metaComponents) {
    switch (component.type) {
      case 'HEADER':
        components.header = {
          type: component.format || 'TEXT',
          text: component.text || ''
        };
        break;
      
      case 'BODY':
        const bodyVariables = (component.text?.match(/\{\{(\d+)\}\}/g) || []).map((match, index) => ({
          index: parseInt(match.replace(/[{}]/g, '')),
          example: component.example?.body_text?.[0]?.[index] || ''
        }));
        
        components.body = {
          text: component.text || '',
          variables: bodyVariables
        };
        break;
      
      case 'FOOTER':
        components.footer = { text: component.text || '' };
        break;
      
      case 'BUTTONS':
        components.buttons = (component.buttons || []).map(btn => ({
          type: btn.type,
          text: btn.text,
          url: btn.url,
          phoneNumber: btn.phone_number
        }));
        break;
    }
  }

  return components;
}
