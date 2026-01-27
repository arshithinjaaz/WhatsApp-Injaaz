const mongoose = require('mongoose');
const Contact = require('../models/Contact');
const Tag = require('../models/Tag');

/**
 * Check if contact is within 24-hour customer service window.
 */
function isWithin24HourWindow(contact) {
  if (!contact || !contact.lastMessageAt) return false;
  if (contact.lastMessageType !== 'inbound') return false;
  const hoursSince = (Date.now() - new Date(contact.lastMessageAt).getTime()) / (1000 * 60 * 60);
  return hoursSince < 24;
}

exports.getContacts = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    const { tag, search, page = 1, limit = 20 } = req.query;
    // Admin can see all contacts, regular users only their own
    const query = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    if (tag) {
      query.tags = tag;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const contacts = await Contact.find(query)
      .populate('tags', 'name color')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Contact.countDocuments(query);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

exports.getContact = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    const { id } = req.params;

    const query = { _id: id };
    // Admin can access any contact, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const contact = await Contact.findOne(query).populate('tags', 'name color');

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contact'
    });
  }
};

/**
 * Get send status for a contact (24-hour window).
 * Returns whether normal text messages can be sent or a template is required.
 */
exports.getSendStatus = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    const { id } = req.params;
    const query = { _id: id };
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const contact = await Contact.findOne(query);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    const canSendNormalMessage = isWithin24HourWindow(contact);
    const lastInboundAt = contact.lastMessageType === 'inbound' ? contact.lastMessageAt : null;
    const windowClosesAt = lastInboundAt
      ? new Date(new Date(lastInboundAt).getTime() + 24 * 60 * 60 * 1000)
      : null;

    res.json({
      success: true,
      data: {
        canSendNormalMessage,
        lastInboundAt,
        windowClosesAt,
        hint: canSendNormalMessage
          ? 'You can send a normal message (window open).'
          : '24-hour window closed. Use an approved template via Broadcasts, or ask this contact to message you first.'
      }
    });
  } catch (error) {
    console.error('Get send status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get send status'
    });
  }
};

exports.createContact = async (req, res) => {
  try {
    const { name, phoneNumber, email, tags } = req.body;

    // Check if contact exists
    const existingContact = await Contact.findOne({ phoneNumber });
    if (existingContact) {
      return res.status(400).json({
        success: false,
        message: 'Contact with this phone number already exists'
      });
    }

    const contact = new Contact({
      name,
      phoneNumber,
      email,
      tags: tags || [],
      createdBy: req.user._id
    });

    await contact.save();
    await contact.populate('tags', 'name color');

    res.status(201).json({
      success: true,
      message: 'Contact created successfully',
      data: contact
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

exports.updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, tags, isActive } = req.body;

    const query = { _id: id };
    // Admin can update any contact, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const contact = await Contact.findOne(query);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (name) contact.name = name;
    if (email) contact.email = email;
    if (tags !== undefined) contact.tags = tags;
    if (isActive !== undefined) contact.isActive = isActive;

    await contact.save();
    await contact.populate('tags', 'name color');

    res.json({
      success: true,
      message: 'Contact updated successfully',
      data: contact
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    const query = { _id: id };
    // Admin can delete any contact, regular users only their own
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }

    const contact = await Contact.findOneAndDelete(query);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

exports.addTagsToContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { tagIds } = req.body;

    const contact = await Contact.findOne({
      _id: id,
      createdBy: req.user._id
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    // Add tags (avoid duplicates)
    const existingTags = contact.tags.map(t => t.toString());
    const newTags = tagIds.filter(tagId => !existingTags.includes(tagId.toString()));
    contact.tags = [...contact.tags, ...newTags];

    await contact.save();
    await contact.populate('tags', 'name color');

    // Update tag contact counts
    for (const tagId of newTags) {
      await Tag.findByIdAndUpdate(tagId, { $inc: { contactCount: 1 } });
    }

    res.json({
      success: true,
      message: 'Tags added successfully',
      data: contact
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

exports.removeTagsFromContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { tagIds } = req.body;

    const contact = await Contact.findOne({
      _id: id,
      createdBy: req.user._id
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    contact.tags = contact.tags.filter(tag => !tagIds.includes(tag.toString()));
    await contact.save();
    await contact.populate('tags', 'name color');

    // Update tag contact counts
    for (const tagId of tagIds) {
      await Tag.findByIdAndUpdate(tagId, { $inc: { contactCount: -1 } });
    }

    res.json({
      success: true,
      message: 'Tags removed successfully',
      data: contact
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

/**
 * Opt-out a contact (unsubscribe from messages)
 */
exports.optOutContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const contact = await Contact.findOne({
      _id: id,
      createdBy: req.user._id
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (contact.optedOut) {
      return res.status(400).json({
        success: false,
        message: 'Contact is already opted out'
      });
    }

    await contact.optOut(reason || 'manual');

    res.json({
      success: true,
      message: 'Contact opted out successfully',
      data: contact
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};

/**
 * Opt-in a contact (re-subscribe to messages)
 */
exports.optInContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findOne({
      _id: id,
      createdBy: req.user._id
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (!contact.optedOut) {
      return res.status(400).json({
        success: false,
        message: 'Contact is not opted out'
      });
    }

    await contact.optIn('manual');

    res.json({
      success: true,
      message: 'Contact opted in successfully',
      data: contact
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch contacts'
    });
  }
};
