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

    console.log('✨ Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - 1 user (admin@test.com / admin123)`);
    console.log(`   - ${tags.length} tags`);
    console.log(`   - ${contacts.length} contacts`);
    console.log(`   - ${broadcasts.length} broadcasts`);
    console.log(`   - ${messages.length} messages`);
    console.log(`   - ${tickets.length} tickets\n`);
    console.log('🚀 You can now test the dashboard!');
    console.log('   Login with: admin@test.com / admin123\n');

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
