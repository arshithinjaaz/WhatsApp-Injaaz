const mongoose = require('mongoose');
require('dotenv').config();

// Import models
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

// Cleanup test data
const cleanupData = async () => {
  try {
    console.log('🧹 Starting cleanup of test data...\n');

    // Count before deletion
    const counts = {
      contacts: await Contact.countDocuments(),
      tags: await Tag.countDocuments(),
      broadcasts: await Broadcast.countDocuments(),
      messages: await Message.countDocuments(),
      tickets: await Ticket.countDocuments(),
      templates: await Template.countDocuments()
    };

    console.log('📊 Current data counts:');
    console.log(`   - Contacts: ${counts.contacts}`);
    console.log(`   - Tags: ${counts.tags}`);
    console.log(`   - Broadcasts: ${counts.broadcasts}`);
    console.log(`   - Messages: ${counts.messages}`);
    console.log(`   - Tickets: ${counts.tickets}`);
    console.log(`   - Templates: ${counts.templates}\n`);

    // Ask for confirmation (in production, you'd use readline)
    console.log('⚠️  This will delete ALL test data (contacts, tags, broadcasts, messages, tickets, templates)');
    console.log('   The admin user will be kept.\n');

    // Delete all test data
    console.log('🗑️  Deleting test data...');
    
    await Contact.deleteMany({});
    console.log('   ✅ Deleted all contacts');
    
    await Tag.deleteMany({});
    console.log('   ✅ Deleted all tags');
    
    await Broadcast.deleteMany({});
    console.log('   ✅ Deleted all broadcasts');
    
    await Message.deleteMany({});
    console.log('   ✅ Deleted all messages');
    
    await Ticket.deleteMany({});
    console.log('   ✅ Deleted all tickets');
    
    await Template.deleteMany({});
    console.log('   ✅ Deleted all templates');

    console.log('\n✨ Cleanup completed successfully!');
    console.log('📝 Your database is now clean and ready for real data.');
    console.log('👤 Admin user (admin@test.com) is still available for login.\n');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    throw error;
  }
};

// Run cleanup
const runCleanup = async () => {
  await connectDB();
  await cleanupData();
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
};

runCleanup();
