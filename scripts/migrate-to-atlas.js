/**
 * Migrate data from local MongoDB to MongoDB Atlas
 * 
 * Usage:
 * 1. Update .env with Atlas connection string
 * 2. Keep local MongoDB running
 * 3. Run: node scripts/migrate-to-atlas.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Local MongoDB connection (source)
const LOCAL_MONGODB_URI = 'mongodb://localhost:27017/whatsapp-injaaz';

// Atlas MongoDB connection (destination) - from .env
const ATLAS_MONGODB_URI = process.env.MONGODB_URI;

if (!ATLAS_MONGODB_URI || ATLAS_MONGODB_URI.includes('localhost')) {
  console.error('❌ Error: MONGODB_URI in .env must be set to Atlas connection string');
  console.log('   Current value:', ATLAS_MONGODB_URI || 'not set');
  console.log('   Expected format: mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/whatsapp-injaaz');
  process.exit(1);
}

// Collections to migrate
const collections = [
  'users',
  'contacts',
  'tags',
  'templates',
  'broadcasts',
  'messages',
  'tickets'
];

async function migrateCollection(localDb, atlasDb, collectionName) {
  try {
    console.log(`\n📦 Migrating ${collectionName}...`);
    
    // Get all documents from local
    const localCollection = localDb.collection(collectionName);
    const documents = await localCollection.find({}).toArray();
    
    if (documents.length === 0) {
      console.log(`   ⚠️  No documents found in local ${collectionName}`);
      return { migrated: 0, skipped: 0 };
    }
    
    console.log(`   Found ${documents.length} document(s)`);
    
    // Insert into Atlas
    const atlasCollection = atlasDb.collection(collectionName);
    
    // Check if collection already has data
    const existingCount = await atlasCollection.countDocuments();
    if (existingCount > 0) {
      console.log(`   ⚠️  Atlas ${collectionName} already has ${existingCount} document(s)`);
      console.log(`   💡 Skipping to avoid duplicates. Delete existing data first if you want to replace.`);
      return { migrated: 0, skipped: documents.length };
    }
    
    // Insert all documents
    if (documents.length > 0) {
      await atlasCollection.insertMany(documents);
      console.log(`   ✅ Migrated ${documents.length} document(s) to Atlas`);
    }
    
    return { migrated: documents.length, skipped: 0 };
  } catch (error) {
    console.error(`   ❌ Error migrating ${collectionName}:`, error.message);
    return { migrated: 0, skipped: 0, error: error.message };
  }
}

async function migrate() {
  let localConnection, atlasConnection;
  let localDb, atlasDb;
  
  try {
    console.log('🚀 Starting migration from local MongoDB to Atlas...\n');
    
    // Connect to local MongoDB
    console.log('📡 Connecting to local MongoDB...');
    localConnection = await mongoose.createConnection(LOCAL_MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }).asPromise();
    localDb = localConnection.db;
    console.log('   ✅ Connected to local MongoDB');
    
    // Connect to Atlas
    console.log('\n📡 Connecting to MongoDB Atlas...');
    atlasConnection = await mongoose.createConnection(ATLAS_MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }).asPromise();
    atlasDb = atlasConnection.db;
    console.log('   ✅ Connected to MongoDB Atlas');
    
    // Migrate each collection
    const results = {};
    let totalMigrated = 0;
    let totalSkipped = 0;
    
    for (const collectionName of collections) {
      const result = await migrateCollection(localDb, atlasDb, collectionName);
      results[collectionName] = result;
      totalMigrated += result.migrated || 0;
      totalSkipped += result.skipped || 0;
    }
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 Migration Summary:');
    console.log('='.repeat(50));
    
    for (const [collection, result] of Object.entries(results)) {
      if (result.error) {
        console.log(`   ❌ ${collection}: Error - ${result.error}`);
      } else if (result.migrated > 0) {
        console.log(`   ✅ ${collection}: ${result.migrated} migrated`);
      } else if (result.skipped > 0) {
        console.log(`   ⏭️  ${collection}: ${result.skipped} skipped (already exists)`);
      } else {
        console.log(`   ⚠️  ${collection}: No data found`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log(`✅ Total migrated: ${totalMigrated} document(s)`);
    if (totalSkipped > 0) {
      console.log(`⏭️  Total skipped: ${totalSkipped} document(s)`);
    }
    console.log('='.repeat(50));
    
    console.log('\n✅ Migration completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Update your .env file to use Atlas connection string');
    console.log('   2. Restart your server');
    console.log('   3. Verify data in Compass connected to Atlas');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    // Close connections
    if (localConnection) {
      await localConnection.close();
      console.log('\n🔌 Closed local MongoDB connection');
    }
    if (atlasConnection) {
      await atlasConnection.close();
      console.log('🔌 Closed Atlas MongoDB connection');
    }
    process.exit(0);
  }
}

// Run migration
migrate().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
