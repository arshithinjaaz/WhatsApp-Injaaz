const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('../models/User');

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

// Create admin user
const createAdmin = async () => {
  try {
    // Get credentials from command line args or use defaults
    const args = process.argv.slice(2);
    let username = 'admin';
    let email = 'admin@injaaz.com';
    let password = 'admin123';

    // Parse command line arguments
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--username' && args[i + 1]) {
        username = args[i + 1];
      } else if (args[i] === '--email' && args[i + 1]) {
        email = args[i + 1];
      } else if (args[i] === '--password' && args[i + 1]) {
        password = args[i + 1];
      }
    }

    console.log('👤 Creating admin user...\n');

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }]
    });

    if (existingUser) {
      // Update existing user to admin
      if (existingUser.role !== 'admin') {
        existingUser.role = 'admin';
        if (password) {
          existingUser.password = password; // Will be hashed by pre-save hook
        }
        await existingUser.save();
        console.log(`✅ Updated existing user to admin:`);
        console.log(`   Username: ${existingUser.username}`);
        console.log(`   Email: ${existingUser.email}`);
        if (password) {
          console.log(`   Password: ${password}`);
        }
      } else {
        console.log(`⚠️  Admin user already exists:`);
        console.log(`   Username: ${existingUser.username}`);
        console.log(`   Email: ${existingUser.email}`);
        if (password) {
          existingUser.password = password; // Will be hashed by pre-save hook
          await existingUser.save();
          console.log(`   ✅ Password updated`);
        }
      }
    } else {
      // Create new admin user
      const adminUser = await User.create({
        username,
        email: email.toLowerCase(),
        password,
        role: 'admin'
      });

      console.log(`✅ Admin user created successfully!\n`);
      console.log('📋 Admin Credentials:');
      console.log(`   Username: ${adminUser.username}`);
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Password: ${password}`);
      console.log(`   Role: ${adminUser.role}\n`);
    }

    console.log('🌐 Login at: http://localhost:3001/login\n');

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    throw error;
  }
};

// Run
const run = async () => {
  await connectDB();
  await createAdmin();
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
};

run();
