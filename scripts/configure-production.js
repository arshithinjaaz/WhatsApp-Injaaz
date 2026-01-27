const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * Configure .env file with production WhatsApp credentials
 * Usage: node scripts/configure-production.js
 */

const ENV_FILE = path.join(__dirname, '..', '.env');
const ENV_EXAMPLE = path.join(__dirname, '..', '.env.example');

// Production credentials (update these)
const PRODUCTION_CONFIG = {
  // WhatsApp Meta credentials
  WHATSAPP_API_TOKEN: 'EAFs6dvhjZA30BQp4bhza1mSfIkypQ1ZCPbNmOHgFrxeAYuj3KFMM6evHF77al7BhaxdubichKF9gLTZCFrL0bXqANqHSC7HMa7rqR7PQyKgLrbrcqxEYo6X7YsQISH7VwiAq1kb3rZCPHMVqL2ZBW43ZCPAvdCdykZCnoRaHd9WU5aCsYYaPILAOueg5iZAXPxfpgy3m9vJfuXmd2RNfAt2YOOifvlC3ZAu6DQrqrDMr6ZCQIFb0tmPXL9BnUXZAD8FxW2R3GUZCA9EGe6oyx9iTdRV4w03x',
  WHATSAPP_PHONE_NUMBER_ID: '1013266191865818',
  WHATSAPP_BUSINESS_ACCOUNT_ID: '1381529380652254',
  WHATSAPP_APP_SECRET: 'b3faa4a509039a3fc37d92339ac13db6',
  
  // Important: Set TEST_MODE to false for production
  TEST_MODE: 'false',
  WHATSAPP_PROVIDER: 'meta',
  
  // Generate a random webhook token if not set
  WEBHOOK_VERIFY_TOKEN: process.env.WEBHOOK_VERIFY_TOKEN || generateRandomToken()
};

function generateRandomToken() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

function configureEnvFile() {
  try {
    // Read existing .env or .env.example
    let envContent = '';
    if (fs.existsSync(ENV_FILE)) {
      console.log('📝 Reading existing .env file...');
      envContent = fs.readFileSync(ENV_FILE, 'utf8');
    } else if (fs.existsSync(ENV_EXAMPLE)) {
      console.log('📝 Reading .env.example file...');
      envContent = fs.readFileSync(ENV_EXAMPLE, 'utf8');
    } else {
      console.log('📝 Creating new .env file...');
      envContent = '';
    }

    // Parse existing env vars
    const envVars = {};
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=');
        envVars[key.trim()] = value.trim();
      }
    });

    // Update with production config
    console.log('\n🔧 Configuring production WhatsApp credentials...\n');
    
    Object.keys(PRODUCTION_CONFIG).forEach(key => {
      const oldValue = envVars[key];
      const newValue = PRODUCTION_CONFIG[key];
      
      if (oldValue !== newValue) {
        envVars[key] = newValue;
        console.log(`   ✅ ${key}`);
        if (key === 'WHATSAPP_API_TOKEN') {
          console.log(`      Token: ${newValue.substring(0, 20)}...`);
        } else {
          console.log(`      Value: ${newValue}`);
        }
      } else {
        console.log(`   ✓ ${key} (already set)`);
      }
    });

    // Ensure TEST_MODE is false
    if (envVars.TEST_MODE === 'true') {
      envVars.TEST_MODE = 'false';
      console.log('   ✅ TEST_MODE set to false (production mode)');
    }

    // Rebuild .env file
    const lines = [];
    
    // Add comments and sections
    lines.push('# ==========================================');
    lines.push('# WhatsApp Injaaz Configuration');
    lines.push('# ==========================================');
    lines.push('');
    lines.push('# Server Configuration');
    lines.push(`PORT=${envVars.PORT || '3000'}`);
    lines.push(`NODE_ENV=${envVars.NODE_ENV || 'development'}`);
    lines.push('');
    lines.push('# Database - MongoDB');
    lines.push(`MONGODB_URI=${envVars.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-injaaz'}`);
    lines.push('');
    lines.push('# JWT Authentication');
    lines.push(`JWT_SECRET=${envVars.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production'}`);
    lines.push(`JWT_EXPIRE=${envVars.JWT_EXPIRE || '7d'}`);
    lines.push('');
    lines.push('# ==========================================');
    lines.push('# WhatsApp Cloud API (Meta) - PRODUCTION');
    lines.push('# ==========================================');
    lines.push('');
    lines.push('# Production mode (TEST_MODE=false)');
    lines.push(`TEST_MODE=${envVars.TEST_MODE}`);
    lines.push(`WHATSAPP_PROVIDER=${envVars.WHATSAPP_PROVIDER}`);
    lines.push('');
    lines.push('# Meta WhatsApp Cloud API credentials');
    lines.push(`WHATSAPP_API_TOKEN=${envVars.WHATSAPP_API_TOKEN}`);
    lines.push(`WHATSAPP_PHONE_NUMBER_ID=${envVars.WHATSAPP_PHONE_NUMBER_ID}`);
    lines.push(`WHATSAPP_BUSINESS_ACCOUNT_ID=${envVars.WHATSAPP_BUSINESS_ACCOUNT_ID}`);
    lines.push(`WHATSAPP_APP_SECRET=${envVars.WHATSAPP_APP_SECRET}`);
    lines.push('');
    lines.push('# Webhook Configuration');
    lines.push(`WEBHOOK_VERIFY_TOKEN=${envVars.WEBHOOK_VERIFY_TOKEN}`);
    lines.push('');
    lines.push('# ==========================================');
    lines.push('# Rate Limiting');
    lines.push('# ==========================================');
    lines.push('');
    lines.push(`RATE_LIMIT_WINDOW_MS=${envVars.RATE_LIMIT_WINDOW_MS || '900000'}`);
    lines.push(`RATE_LIMIT_MAX_REQUESTS=${envVars.RATE_LIMIT_MAX_REQUESTS || '100'}`);
    lines.push('');

    // Write to .env file
    fs.writeFileSync(ENV_FILE, lines.join('\n'), 'utf8');
    
    console.log('\n✨ Configuration completed successfully!');
    console.log(`📄 Updated: ${ENV_FILE}`);
    console.log('\n📋 Summary:');
    console.log('   ✅ WhatsApp API Token configured');
    console.log('   ✅ Phone Number ID: 1013266191865818');
    console.log('   ✅ Business Account ID: 1381529380652254');
    console.log('   ✅ App Secret configured');
    console.log('   ✅ TEST_MODE set to false (production mode)');
    console.log('   ✅ Webhook Verify Token generated');
    console.log('\n🚀 Your application is now configured for production!');
    console.log('   Restart your server to apply changes.\n');

  } catch (error) {
    console.error('❌ Error configuring .env file:', error.message);
    process.exit(1);
  }
}

// Run configuration
configureEnvFile();
