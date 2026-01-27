const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Contact = require('../models/Contact');
const Tag = require('../models/Tag');
const Broadcast = require('../models/Broadcast');
const Message = require('../models/Message');
const Ticket = require('../models/Ticket');
const Template = require('../models/Template');

// Connect to database
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-injaaz';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Seed data
const seedData = async () => {
  try {
    console.log('🌱 Starting to seed database...\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Contact.deleteMany({});
    await Tag.deleteMany({});
    await Broadcast.deleteMany({});
    await Message.deleteMany({});
    await Ticket.deleteMany({});
    await Template.deleteMany({});

    // Create test user
    console.log('👤 Creating test user...');
    // Check if user already exists
    let testUser = await User.findOne({ email: 'admin@test.com' });
    if (testUser) {
      // Update existing user's password
      testUser.password = 'admin123'; // Will be hashed by pre-save hook
      await testUser.save();
      console.log(`✅ Updated existing user: ${testUser.username} (${testUser.email})`);
    } else {
      // Create new user (password will be hashed by pre-save hook)
      testUser = await User.create({
        username: 'admin',
        email: 'admin@test.com',
        password: 'admin123', // Will be hashed by pre-save hook
        role: 'admin'
      });
      console.log(`✅ Created user: ${testUser.username} (${testUser.email})`);
    }
    console.log('   Password: admin123\n');

    // Create tags
    console.log('🏷️  Creating tags...');
    const tags = await Tag.insertMany([
      {
        name: 'VIP',
        description: 'VIP customers',
        color: '#FF5733',
        contactCount: 0,
        createdBy: testUser._id
      },
      {
        name: 'Regular',
        description: 'Regular customers',
        color: '#3B82F6',
        contactCount: 0,
        createdBy: testUser._id
      },
      {
        name: 'New Lead',
        description: 'New potential customers',
        color: '#10B981',
        contactCount: 0,
        createdBy: testUser._id
      },
      {
        name: 'Premium',
        description: 'Premium subscribers',
        color: '#F59E0B',
        contactCount: 0,
        createdBy: testUser._id
      }
    ]);
    console.log(`✅ Created ${tags.length} tags\n`);

    // Create contacts
    console.log('📇 Creating contacts...');
    const contacts = [];
    const names = [
      'John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Williams',
      'David Brown', 'Emily Davis', 'Chris Wilson', 'Lisa Anderson',
      'Robert Taylor', 'Maria Martinez', 'James Thomas', 'Jennifer Garcia',
      'William Rodriguez', 'Patricia Lewis', 'Richard Lee', 'Linda Walker',
      'Joseph Hall', 'Barbara Allen', 'Thomas Young', 'Elizabeth King'
    ];
    const phoneNumbers = [
      '1234567890', '2345678901', '3456789012', '4567890123', '5678901234',
      '6789012345', '7890123456', '8901234567', '9012345678', '0123456789',
      '1122334455', '2233445566', '3344556677', '4455667788', '5566778899',
      '6677889900', '7788990011', '8899001122', '9900112233', '0011223344'
    ];

    for (let i = 0; i < 20; i++) {
      const contactTags = [];
      if (i < 5) contactTags.push(tags[0]._id); // VIP
      else if (i < 10) contactTags.push(tags[1]._id); // Regular
      else if (i < 15) contactTags.push(tags[2]._id); // New Lead
      else contactTags.push(tags[3]._id); // Premium

      const contact = await Contact.create({
        name: names[i],
        phoneNumber: phoneNumbers[i],
        email: `${names[i].toLowerCase().replace(' ', '.')}@example.com`,
        tags: contactTags,
        isActive: true,
        createdBy: testUser._id
      });
      contacts.push(contact);

      // Update tag counts
      for (const tagId of contactTags) {
        await Tag.findByIdAndUpdate(tagId, { $inc: { contactCount: 1 } });
      }
    }
    console.log(`✅ Created ${contacts.length} contacts\n`);

    // Create broadcasts
    console.log('📢 Creating broadcasts...');
    const broadcasts = await Broadcast.insertMany([
      {
        name: 'Welcome Campaign',
        message: 'Welcome to our service! We\'re excited to have you on board.',
        recipients: contacts.slice(0, 10).map(c => c._id),
        tags: [tags[2]._id],
        status: 'completed',
        totalRecipients: 10,
        sentCount: 10,
        deliveredCount: 9,
        failedCount: 1,
        startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 3600000),
        createdBy: testUser._id
      },
      {
        name: 'VIP Promotion',
        message: 'Exclusive offer for our VIP customers! Get 20% off on all products.',
        recipients: contacts.slice(0, 5).map(c => c._id),
        tags: [tags[0]._id],
        status: 'completed',
        totalRecipients: 5,
        sentCount: 5,
        deliveredCount: 5,
        failedCount: 0,
        startedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 1800000),
        createdBy: testUser._id
      },
      {
        name: 'New Product Launch',
        message: 'Check out our new product line! Limited time offer available.',
        recipients: contacts.slice(5, 15).map(c => c._id),
        tags: [tags[1]._id, tags[2]._id],
        status: 'sending',
        totalRecipients: 10,
        sentCount: 7,
        deliveredCount: 6,
        failedCount: 1,
        startedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        createdBy: testUser._id
      }
    ]);
    console.log(`✅ Created ${broadcasts.length} broadcasts\n`);

    // Create messages
    console.log('💬 Creating messages...');
    const messages = [];
    const statuses = ['sent', 'delivered', 'read', 'failed', 'pending'];
    
    for (const broadcast of broadcasts) {
      for (const recipientId of broadcast.recipients) {
        const contact = contacts.find(c => c._id.toString() === recipientId.toString());
        if (!contact) continue;

        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const message = await Message.create({
          contact: contact._id,
          phoneNumber: contact.phoneNumber,
          message: broadcast.message,
          type: 'broadcast',
          status: status,
          whatsappMessageId: `wamid.${Math.random().toString(36).substr(2, 9)}`,
          broadcastId: broadcast._id,
          sentAt: status !== 'pending' ? new Date() : null,
          deliveredAt: (status === 'delivered' || status === 'read') ? new Date() : null,
          readAt: status === 'read' ? new Date() : null,
          createdBy: testUser._id
        });
        messages.push(message);
      }
    }
    console.log(`✅ Created ${messages.length} messages\n`);

    // Create tickets
    console.log('🎫 Creating tickets...');
    // Generate ticket numbers manually (insertMany doesn't trigger pre-save hooks)
    const ticketCount = await Ticket.countDocuments();
    const baseTime = Date.now();
    
    const ticketData = [
      {
        ticketNumber: `TKT-${baseTime}-${ticketCount + 1}`,
        contact: contacts[0]._id,
        phoneNumber: contacts[0].phoneNumber,
        subject: 'Product Inquiry',
        description: 'I would like to know more about your premium products.',
        status: 'open',
        priority: 'medium',
        category: 'Sales',
        messages: [
          {
            type: 'incoming',
            message: 'Hello, I have a question about your products.',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            type: 'outgoing',
            message: 'Hello! We\'d be happy to help. What would you like to know?',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 3600000)
          }
        ],
        createdBy: testUser._id
      },
      {
        ticketNumber: `TKT-${baseTime + 1}-${ticketCount + 2}`,
        contact: contacts[1]._id,
        phoneNumber: contacts[1].phoneNumber,
        subject: 'Technical Support',
        description: 'I\'m having trouble accessing my account.',
        status: 'in_progress',
        priority: 'high',
        category: 'Support',
        assignedTo: testUser._id,
        messages: [
          {
            type: 'incoming',
            message: 'I can\'t log into my account. Can you help?',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          }
        ],
        createdBy: testUser._id
      },
      {
        ticketNumber: `TKT-${baseTime + 2}-${ticketCount + 3}`,
        contact: contacts[2]._id,
        phoneNumber: contacts[2].phoneNumber,
        subject: 'Order Status',
        description: 'When will my order be delivered?',
        status: 'resolved',
        priority: 'low',
        category: 'Order',
        resolvedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        messages: [
          {
            type: 'incoming',
            message: 'What\'s the status of my order?',
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000)
          },
          {
            type: 'outgoing',
            message: 'Your order is out for delivery and will arrive today.',
            timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000)
          }
        ],
        createdBy: testUser._id
      },
      {
        ticketNumber: `TKT-${baseTime + 3}-${ticketCount + 4}`,
        contact: contacts[3]._id,
        phoneNumber: contacts[3].phoneNumber,
        subject: 'Billing Question',
        description: 'I have a question about my recent invoice.',
        status: 'open',
        priority: 'medium',
        category: 'Billing',
        createdBy: testUser._id
      },
      {
        ticketNumber: `TKT-${baseTime + 4}-${ticketCount + 5}`,
        contact: contacts[4]._id,
        phoneNumber: contacts[4].phoneNumber,
        subject: 'Feature Request',
        description: 'I would like to suggest a new feature.',
        status: 'closed',
        priority: 'low',
        category: 'Feedback',
        closedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        createdBy: testUser._id
      }
    ];
    
    const tickets = await Ticket.insertMany(ticketData);
    console.log(`✅ Created ${tickets.length} tickets\n`);

    // Create templates (production-ready with Meta integration)
    console.log('📝 Creating message templates...');
    const now = new Date();
    const templates = await Template.insertMany([
      {
        name: 'welcome_message',
        category: 'UTILITY',
        language: 'en',
        status: 'APPROVED',
        metaTemplateId: '1234567890123456', // Production Meta template ID
        lastSyncedAt: new Date(now - 2 * 60 * 60 * 1000), // Synced 2 hours ago
        syncedFromMeta: true,
        components: {
          header: { type: 'TEXT', text: 'Welcome!' },
          body: {
            text: 'Hello {{1}}! Welcome to our service. We\'re excited to have you on board. If you have any questions, feel free to reach out.',
            variables: [{ index: 1, example: 'John' }]
          },
          footer: { text: 'Reply STOP to unsubscribe' }
        },
        stats: { sent: 150, delivered: 145, read: 120, failed: 5 },
        createdBy: testUser._id
      },
      {
        name: 'order_confirmation',
        category: 'UTILITY',
        language: 'en',
        status: 'APPROVED',
        metaTemplateId: '2345678901234567', // Production Meta template ID
        lastSyncedAt: new Date(now - 1 * 60 * 60 * 1000), // Synced 1 hour ago
        syncedFromMeta: true,
        components: {
          header: { type: 'TEXT', text: 'Order Confirmed' },
          body: {
            text: 'Hi {{1}}, your order #{{2}} has been confirmed! Estimated delivery: {{3}}. Track your order at {{4}}',
            variables: [
              { index: 1, example: 'Sarah' },
              { index: 2, example: 'ORD-12345' },
              { index: 3, example: 'Tomorrow, 3-5 PM' },
              { index: 4, example: 'https://track.example.com/12345' }
            ]
          },
          footer: { text: 'Thank you for your purchase!' }
        },
        stats: { sent: 500, delivered: 490, read: 400, failed: 10 },
        createdBy: testUser._id
      },
      {
        name: 'promotion_offer',
        category: 'MARKETING',
        language: 'en',
        status: 'APPROVED',
        metaTemplateId: '3456789012345678', // Production Meta template ID
        lastSyncedAt: new Date(now - 30 * 60 * 1000), // Synced 30 minutes ago
        syncedFromMeta: true,
        components: {
          header: { type: 'TEXT', text: '🎉 Special Offer!' },
          body: {
            text: 'Hey {{1}}! Don\'t miss out on our exclusive {{2}}% discount! Use code {{3}} at checkout. Valid until {{4}}.',
            variables: [
              { index: 1, example: 'Mike' },
              { index: 2, example: '20' },
              { index: 3, example: 'SAVE20' },
              { index: 4, example: 'Dec 31, 2024' }
            ]
          },
          footer: { text: 'Reply STOP to opt-out' },
          buttons: [
            { type: 'URL', text: 'Shop Now', url: 'https://shop.example.com' }
          ]
        },
        stats: { sent: 1000, delivered: 950, read: 600, failed: 50 },
        createdBy: testUser._id
      },
      {
        name: 'appointment_reminder',
        category: 'UTILITY',
        language: 'en',
        status: 'PENDING',
        metaTemplateId: '4567890123456789', // Submitted to Meta, pending approval
        lastSyncedAt: new Date(now - 24 * 60 * 60 * 1000), // Synced yesterday
        syncedFromMeta: false,
        components: {
          body: {
            text: 'Hi {{1}}, this is a reminder for your appointment on {{2}} at {{3}}. Please reply YES to confirm or NO to reschedule.',
            variables: [
              { index: 1, example: 'Lisa' },
              { index: 2, example: 'Monday, Jan 15' },
              { index: 3, example: '2:00 PM' }
            ]
          }
        },
        createdBy: testUser._id
      },
      {
        name: 'otp_verification',
        category: 'AUTHENTICATION',
        language: 'en',
        status: 'APPROVED',
        metaTemplateId: '5678901234567890', // Production Meta template ID
        lastSyncedAt: new Date(now - 5 * 60 * 1000), // Synced 5 minutes ago
        syncedFromMeta: true,
        components: {
          body: {
            text: 'Your verification code is {{1}}. This code expires in 10 minutes. Do not share this code with anyone.',
            variables: [{ index: 1, example: '123456' }]
          }
        },
        stats: { sent: 2000, delivered: 1980, read: 1900, failed: 20 },
        createdBy: testUser._id
      },
      {
        name: 'feedback_request',
        category: 'MARKETING',
        language: 'en',
        status: 'REJECTED',
        metaTemplateId: '6789012345678901', // Was submitted but rejected
        lastSyncedAt: new Date(now - 3 * 24 * 60 * 60 * 1000), // Synced 3 days ago
        syncedFromMeta: false,
        rejectionReason: 'Template content appears promotional but is categorized incorrectly',
        components: {
          body: {
            text: 'Hi {{1}}, we\'d love to hear your feedback! How was your recent experience with us? Reply with a number 1-5.',
            variables: [{ index: 1, example: 'Customer' }]
          }
        },
        createdBy: testUser._id
      },
      {
        name: 'payment_reminder',
        category: 'UTILITY',
        language: 'en',
        status: 'PAUSED',
        metaTemplateId: '7890123456789012', // Paused in Meta
        lastSyncedAt: new Date(now - 12 * 60 * 60 * 1000), // Synced 12 hours ago
        syncedFromMeta: true,
        components: {
          body: {
            text: 'Hi {{1}}, this is a friendly reminder that your payment of {{2}} for invoice {{3}} is due on {{4}}.',
            variables: [
              { index: 1, example: 'Customer' },
              { index: 2, example: '$100' },
              { index: 3, example: 'INV-2024-001' },
              { index: 4, example: 'Jan 30, 2024' }
            ]
          },
          footer: { text: 'Thank you for your business!' }
        },
        stats: { sent: 300, delivered: 290, read: 250, failed: 10 },
        createdBy: testUser._id
      }
    ]);
    console.log(`✅ Created ${templates.length} templates\n`);

    console.log('✨ Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - 1 user (admin@test.com / admin123)`);
    console.log(`   - ${tags.length} tags`);
    console.log(`   - ${contacts.length} contacts`);
    console.log(`   - ${broadcasts.length} broadcasts`);
    console.log(`   - ${messages.length} messages`);
    console.log(`   - ${tickets.length} tickets`);
    console.log(`   - ${templates.length} templates (${templates.filter(t => t.metaTemplateId).length} with Meta integration)\n`);
    console.log('🚀 Production-ready templates included!');
    console.log('   ✅ Templates with Meta Template IDs');
    console.log('   ✅ "Check Status" button available');
    console.log('   ✅ "Sync from Meta" functionality');
    console.log('   ✅ Last synced timestamps\n');
    console.log('🌐 Access the dashboard:');
    console.log('   Login: admin@test.com / admin123');
    console.log('   URL: http://localhost:3001\n');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

// Run seed
const runSeed = async () => {
  await connectDB();
  await seedData();
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
};

runSeed();
