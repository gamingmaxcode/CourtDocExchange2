#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Building SIMPERA for production...');

try {
  // Clean previous builds
  console.log('🧹 Cleaning previous builds...');
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
  }

  // Build frontend
  console.log('⚛️ Building frontend...');
  execSync('npm run build', { stdio: 'inherit' });

  // Create dist directory structure
  console.log('📁 Creating distribution structure...');
  fs.mkdirSync('dist', { recursive: true });
  fs.mkdirSync('dist/server', { recursive: true });
  fs.mkdirSync('dist/uploads', { recursive: true });

  // Copy server files
  console.log('🗂️ Copying server files...');
  execSync('cp -r server/* dist/server/', { stdio: 'inherit' });
  execSync('cp -r shared dist/', { stdio: 'inherit' });
  
  // Copy package files
  execSync('cp package.json dist/', { stdio: 'inherit' });
  execSync('cp package-lock.json dist/', { stdio: 'inherit' });
  
  // Copy configuration files
  if (fs.existsSync('ecosystem.config.js')) {
    execSync('cp ecosystem.config.js dist/', { stdio: 'inherit' });
  }
  
  // Copy built frontend to dist
  if (fs.existsSync('dist-frontend')) {
    execSync('cp -r dist-frontend dist/public', { stdio: 'inherit' });
  }

  // Create production package.json
  console.log('📦 Creating production package.json...');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  // Remove dev dependencies for production
  const prodPackageJson = {
    ...packageJson,
    scripts: {
      start: "node server/index.js",
      "db:push": "drizzle-kit push"
    },
    devDependencies: undefined
  };
  
  fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

  console.log('✅ Build completed successfully!');
  console.log('📋 Next steps:');
  console.log('1. Upload the dist/ folder contents to your hosting');
  console.log('2. Run npm install --production in your hosting');
  console.log('3. Set up your environment variables');
  console.log('4. Run npm start to start the application');

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}