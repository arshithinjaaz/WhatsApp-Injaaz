/**
 * Build frontend script
 * Ensures devDependencies are installed before building
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const frontendDir = path.join(__dirname, '..', 'frontend');

console.log('📦 Building frontend...');
console.log(`   Directory: ${frontendDir}`);

try {
  // Change to frontend directory
  process.chdir(frontendDir);
  
  // Install dependencies (including devDependencies)
  // Temporarily unset NODE_ENV to ensure devDependencies are installed
  const originalNodeEnv = process.env.NODE_ENV;
  delete process.env.NODE_ENV;
  
  console.log('   Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  // Restore NODE_ENV
  if (originalNodeEnv) {
    process.env.NODE_ENV = originalNodeEnv;
  }
  
  // Build frontend
  console.log('   Building React app...');
  execSync('npm run build', { stdio: 'inherit' });
  
  console.log('✅ Frontend built successfully!');
} catch (error) {
  console.error('❌ Frontend build failed:', error.message);
  process.exit(1);
}
