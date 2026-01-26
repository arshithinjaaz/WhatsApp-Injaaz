const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const Contact = require('../models/Contact');

exports.getTickets = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }

    const { status, contactId, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (contactId) {
      query.contact = contactId;
    }

    const tickets = await Ticket.find(query)
      .populate('contact', 'name phoneNumber email')
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Ticket.countDocuments(query);

    res.json({
      success: true,
      data: tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch tickets'
    });
  }
};

exports.getTicket = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not available'
      });
    }
    const { id } = req.params;

    const ticket = await Ticket.findById(id)
      .populate('contact', 'name phoneNumber email')
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Ticket controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process request'
    });
  }
};

exports.createTicket = async (req, res) => {
  try {
    const { contactId, subject, description, priority, category } = req.body;

    const contact = await Contact.findById(contactId);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    const ticket = new Ticket({
      contact: contactId,
      phoneNumber: contact.phoneNumber,
      subject,
      description,
      priority: priority || 'medium',
      category,
      createdBy: req.user._id
    });

    await ticket.save();
    await ticket.populate('contact', 'name phoneNumber email');

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: ticket
    });
  } catch (error) {
    console.error('Ticket controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process request'
    });
  }
};

exports.updateTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assignedTo, category } = req.body;

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignedTo) ticket.assignedTo = assignedTo;
    if (category) ticket.category = category;

    if (status === 'resolved') {
      ticket.resolvedAt = new Date();
    } else if (status === 'closed') {
      ticket.closedAt = new Date();
    }

    await ticket.save();
    await ticket.populate('contact', 'name phoneNumber email');
    await ticket.populate('assignedTo', 'username email');

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: ticket
    });
  } catch (error) {
    console.error('Ticket controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process request'
    });
  }
};

exports.addMessageToTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { message, type } = req.body;

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    ticket.messages.push({
      type: type || 'outgoing',
      message,
      timestamp: new Date()
    });

    await ticket.save();

    res.json({
      success: true,
      message: 'Message added to ticket',
      data: ticket
    });
  } catch (error) {
    console.error('Ticket controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process request'
    });
  }
};
