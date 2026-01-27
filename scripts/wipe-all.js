const mongoose = require('mongoose');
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
    console.log('✅ Connected to MongoDB\n');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Wipe ALL data
const wipeAllData = async () => {
  try {
    console.log('🗑️  WIPING ALL DATA FROM DATABASE...\n');

    // Count before deletion
    const counts = {
      users: await User.countDocuments(),
      contacts: await Contact.countDocuments(),
      tags: await Tag.countDocuments(),
      broadcasts: await Broadcast.countDocuments(),
      messages: await Message.countDocuments(),
      tickets: await Ticket.countDocuments(),
      templates: await Template.countDocuments()
    };

    console.log('📊 Current data counts:');
    console.log(`   - Users: ${counts.users}`);
    console.log(`   - Contacts: ${counts.contacts}`);
    console.log(`   - Tags: ${counts.tags}`);
    console.log(`   - Broadcasts: ${counts.broadcasts}`);
    console.log(`   - Messages: ${counts.messages}`);
    console.log(`   - Tickets: ${counts.tickets}`);
    console.log(`   - Templates: ${counts.templates}\n`);

    console.log('⚠️  WARNING: This will delete ALL data including users!');
    console.log('   Only run this if you want a completely clean database.\n');

    // Delete ALL data
    console.log('🗑️  Deleting all data...\n');
    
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
    
    await User.deleteMany({});
    console.log('   ✅ Deleted all users\n');

    console.log('✨ Database completely wiped!');
    console.log('📝 Your database is now empty and ready for production use.');
    console.log('💡 Run "npm run seed" if you need test data, or start adding real data.\n');

  } catch (error) {
    console.error('❌ Error during wipe:', error);
    throw error;
  }
};

// Run wipe
const runWipe = async () => {
  await connectDB();
  await wipeAllData();
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
};

runWipe();
