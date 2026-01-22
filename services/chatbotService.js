const Contact = require('../models/Contact');
const Ticket = require('../models/Ticket');
const whatsappService = require('./whatsappService');

class ChatbotService {
  constructor() {
    this.commands = {
      'create_ticket': this.handleCreateTicket.bind(this),
      'check_ticket': this.handleCheckTicket.bind(this),
      'update_ticket': this.handleUpdateTicket.bind(this),
      'help': this.handleHelp.bind(this)
    };
  }

  /**
   * Process incoming message and determine response
   */
  async processMessage(phoneNumber, message) {
    try {
      // Normalize message
      const normalizedMessage = message.toLowerCase().trim();
      
      // Check for commands
      if (normalizedMessage.startsWith('/')) {
        return await this.handleCommand(phoneNumber, normalizedMessage);
      }

      // Check if user is in ticket creation flow
      const contact = await Contact.findOne({ phoneNumber });
      if (contact && contact.metadata?.get('ticket_flow') === 'active') {
        return await this.continueTicketCreation(contact, message);
      }

      // Default: show help
      return await this.handleHelp(phoneNumber);
    } catch (error) {
      console.error('Chatbot processing error:', error);
      return {
        response: 'Sorry, I encountered an error. Please try again later.',
        shouldSend: true
      };
    }
  }

  /**
   * Handle command-based messages
   */
  async handleCommand(phoneNumber, message) {
    const parts = message.split(' ');
    const command = parts[0].substring(1); // Remove '/'
    const args = parts.slice(1);

    if (this.commands[command]) {
      return await this.commands[command](phoneNumber, args);
    }

    return {
      response: 'Unknown command. Type /help for available commands.',
      shouldSend: true
    };
  }

  /**
   * Handle ticket creation
   */
  async handleCreateTicket(phoneNumber, args) {
    let contact = await Contact.findOne({ phoneNumber });
    
    if (!contact) {
      // Create contact if doesn't exist
      contact = new Contact({
        name: phoneNumber,
        phoneNumber,
        createdBy: null // System created
      });
      await contact.save();
    }

    // Start ticket creation flow
    if (!contact.metadata) {
      contact.metadata = new Map();
    }
    contact.metadata.set('ticket_flow', 'active');
    contact.metadata.set('ticket_step', 'subject');
    await contact.save();

    return {
      response: '📝 Let\'s create a ticket!\n\nPlease provide a brief subject for your ticket:',
      shouldSend: true
    };
  }

  /**
   * Continue ticket creation flow
   */
  async continueTicketCreation(contact, message) {
    const step = contact.metadata.get('ticket_step');
    let response = '';
    let shouldSend = true;

    switch (step) {
      case 'subject':
        contact.metadata.set('ticket_subject', message);
        contact.metadata.set('ticket_step', 'description');
        response = 'Great! Now please describe your issue in detail:';
        break;

      case 'description':
        const subject = contact.metadata.get('ticket_subject');
        
        // Create ticket
        const ticket = new Ticket({
          contact: contact._id,
          phoneNumber: contact.phoneNumber,
          subject: subject,
          description: message,
          status: 'open',
          priority: 'medium'
        });
        await ticket.save();

        // Clear ticket flow
        contact.metadata.delete('ticket_flow');
        contact.metadata.delete('ticket_step');
        contact.metadata.delete('ticket_subject');
        await contact.save();

        response = `✅ Ticket created successfully!\n\n` +
                  `Ticket Number: ${ticket.ticketNumber}\n` +
                  `Subject: ${ticket.subject}\n` +
                  `Status: ${ticket.status}\n\n` +
                  `You can check your ticket status using:\n` +
                  `/check_ticket ${ticket.ticketNumber}`;
        break;

      default:
        contact.metadata.delete('ticket_flow');
        contact.metadata.delete('ticket_step');
        await contact.save();
        response = 'Ticket creation cancelled. Type /help for available commands.';
    }

    await contact.save();
    return { response, shouldSend };
  }

  /**
   * Handle ticket status check
   */
  async handleCheckTicket(phoneNumber, args) {
    if (!args || args.length === 0) {
      return {
        response: 'Please provide a ticket number.\nUsage: /check_ticket TKT-123456',
        shouldSend: true
      };
    }

    const ticketNumber = args[0];
    const contact = await Contact.findOne({ phoneNumber });
    
    if (!contact) {
      return {
        response: 'Contact not found. Please create a ticket first using /create_ticket',
        shouldSend: true
      };
    }

    const ticket = await Ticket.findOne({ 
      ticketNumber,
      contact: contact._id 
    });

    if (!ticket) {
      return {
        response: `Ticket ${ticketNumber} not found. Please check the ticket number.`,
        shouldSend: true
      };
    }

    const statusEmoji = {
      'open': '🟢',
      'in_progress': '🟡',
      'resolved': '✅',
      'closed': '🔴'
    };

    const response = `📋 Ticket Details\n\n` +
                    `Ticket Number: ${ticket.ticketNumber}\n` +
                    `Subject: ${ticket.subject}\n` +
                    `Status: ${statusEmoji[ticket.status] || ''} ${ticket.status}\n` +
                    `Priority: ${ticket.priority}\n` +
                    `Created: ${ticket.createdAt.toLocaleDateString()}\n\n` +
                    `Description:\n${ticket.description}`;

    return { response, shouldSend: true };
  }

  /**
   * Handle ticket update (admin only, via webhook)
   */
  async handleUpdateTicket(ticketNumber, updateData) {
    const ticket = await Ticket.findOne({ ticketNumber });
    
    if (!ticket) {
      return { success: false, message: 'Ticket not found' };
    }

    if (updateData.status) {
      ticket.status = updateData.status;
      if (updateData.status === 'resolved') {
        ticket.resolvedAt = new Date();
      } else if (updateData.status === 'closed') {
        ticket.closedAt = new Date();
      }
    }

    if (updateData.priority) {
      ticket.priority = updateData.priority;
    }

    await ticket.save();

    // Notify contact about update
    const contact = await Contact.findById(ticket.contact);
    if (contact) {
      const notification = `🔔 Ticket Update\n\n` +
                          `Ticket: ${ticket.ticketNumber}\n` +
                          `Status: ${ticket.status}\n` +
                          `Priority: ${ticket.priority}\n\n` +
                          `Check details: /check_ticket ${ticket.ticketNumber}`;
      
      await whatsappService.sendMessage(contact.phoneNumber, notification);
    }

    return { success: true, ticket };
  }

  /**
   * Handle help command
   */
  async handleHelp(phoneNumber) {
    const response = `🤖 WhatsApp Injaaz Bot\n\n` +
                    `Available Commands:\n\n` +
                    `/create_ticket - Create a new support ticket\n` +
                    `/check_ticket [TICKET_NUMBER] - Check ticket status\n` +
                    `/help - Show this help message\n\n` +
                    `Example:\n` +
                    `/create_ticket\n` +
                    `/check_ticket TKT-1234567890-1`;

    return { response, shouldSend: true };
  }
}

module.exports = new ChatbotService();
