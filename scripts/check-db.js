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

// Check database contents
const checkDatabase = async () => {
  try {
    console.log('📊 Checking database contents...\n');

    const counts = {
      users: await User.countDocuments(),
      contacts: await Contact.countDocuments(),
      tags: await Tag.countDocuments(),
      broadcasts: await Broadcast.countDocuments(),
      messages: await Message.countDocuments(),
      tickets: await Ticket.countDocuments(),
      templates: await Template.countDocuments()
    };

    console.log('📈 Current data counts:');
    console.log(`   👤 Users: ${counts.users}`);
    console.log(`   📇 Contacts: ${counts.contacts}`);
    console.log(`   🏷️  Tags: ${counts.tags}`);
    console.log(`   📢 Broadcasts: ${counts.broadcasts}`);
    console.log(`   💬 Messages: ${counts.messages}`);
    console.log(`   🎫 Tickets: ${counts.tickets}`);
    console.log(`   📝 Templates: ${counts.templates}\n`);

    // Show sample users
    if (counts.users > 0) {
      const users = await User.find({}).select('username email role createdAt').limit(5);
      console.log('👤 Sample users:');
      users.forEach(user => {
        console.log(`   - ${user.username} (${user.email}) - ${user.role} - Created: ${user.createdAt}`);
      });
      console.log('');
    }

    // Show sample contacts
    if (counts.contacts > 0) {
      const contacts = await Contact.find({}).select('name phoneNumber createdAt').limit(5);
      console.log('📇 Sample contacts:');
      contacts.forEach(contact => {
        console.log(`   - ${contact.name} (${contact.phoneNumber}) - Created: ${contact.createdAt}`);
      });
      console.log('');
    }

    // Show sample templates
    if (counts.templates > 0) {
      const templates = await Template.find({}).select('name status createdAt').limit(5);
      console.log('📝 Sample templates:');
      templates.forEach(template => {
        console.log(`   - ${template.name} (${template.status}) - Created: ${template.createdAt}`);
      });
      console.log('');
    }

    // Summary
    const totalRecords = Object.values(counts).reduce((sum, count) => sum + count, 0);
    if (totalRecords === 0) {
      console.log('✨ Database is empty!');
      console.log('💡 Run "npm run seed" to populate with test data\n');
    } else if (counts.users === 0) {
      console.log('⚠️  Database has data but no users!');
      console.log('💡 Run "npm run seed" to create test user\n');
    } else {
      console.log(`✅ Database contains ${totalRecords} total records`);
      console.log('💡 If you see old data in the frontend, try:');
      console.log('   1. Hard refresh browser (Ctrl+Shift+R or Ctrl+F5)');
      console.log('   2. Close and reopen the browser tab');
      console.log('   3. Clear browser cache\n');
    }

  } catch (error) {
    console.error('❌ Error checking database:', error);
    throw error;
  }
};

// Run check
const runCheck = async () => {
  await connectDB();
  await checkDatabase();
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
};

runCheck();
