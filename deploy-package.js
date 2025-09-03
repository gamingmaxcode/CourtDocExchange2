#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const { execSync } = require('child_process');

console.log('📦 Creating deployment package for SIMPERA...');

async function createDeploymentPackage() {
  try {
    // 1. Build the application
    console.log('🔨 Building application...');
    execSync('node build.js', { stdio: 'inherit' });

    // 2. Create deployment folder
    const deployDir = 'simpera-deployment';
    if (fs.existsSync(deployDir)) {
      fs.rmSync(deployDir, { recursive: true, force: true });
    }
    fs.mkdirSync(deployDir, { recursive: true });

    // 3. Copy necessary files
    console.log('📁 Copying files for deployment...');
    
    const filesToCopy = [
      { src: 'dist', dest: `${deployDir}/app` },
      { src: 'database-setup.sql', dest: `${deployDir}/database-setup.sql` },
      { src: 'env.example', dest: `${deployDir}/env.example` },
      { src: 'DEPLOY_GUIDE.md', dest: `${deployDir}/DEPLOY_GUIDE.md` },
      { src: 'cpanel-specific.md', dest: `${deployDir}/CPANEL_GUIDE.md` }
    ];

    filesToCopy.forEach(file => {
      if (fs.existsSync(file.src)) {
        if (fs.statSync(file.src).isDirectory()) {
          execSync(`cp -r ${file.src} ${file.dest}`, { stdio: 'inherit' });
        } else {
          execSync(`cp ${file.src} ${file.dest}`, { stdio: 'inherit' });
        }
      }
    });

    // 4. Create deployment instructions
    const instructions = `
# SIMPERA Deployment Package

## 📋 Isi Package:
- app/          : Aplikasi yang sudah di-build
- database-setup.sql : Script setup database
- env.example   : Template environment variables
- DEPLOY_GUIDE.md : Panduan deploy lengkap
- CPANEL_GUIDE.md : Panduan khusus cPanel

## 🚀 Quick Start:
1. Baca DEPLOY_GUIDE.md untuk panduan lengkap
2. Baca CPANEL_GUIDE.md untuk panduan khusus cPanel
3. Upload folder app/ ke hosting Anda
4. Setup database dengan database-setup.sql
5. Copy env.example ke .env dan sesuaikan
6. Install dependencies: npm install --production
7. Start aplikasi: npm start

## 📞 Support:
Jika ada masalah, cek troubleshooting di DEPLOY_GUIDE.md
`;

    fs.writeFileSync(`${deployDir}/README.md`, instructions);

    // 5. Create ZIP package
    console.log('🗜️ Creating ZIP package...');
    
    const output = fs.createWriteStream('simpera-deployment.zip');
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      console.log('✅ Deployment package created successfully!');
      console.log(`📦 Package size: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`);
      console.log('📁 Files created:');
      console.log('   - simpera-deployment/ (folder)');
      console.log('   - simpera-deployment.zip (archive)');
      console.log('');
      console.log('🚀 Next steps:');
      console.log('1. Extract simpera-deployment.zip');
      console.log('2. Follow instructions in DEPLOY_GUIDE.md');
      console.log('3. Upload app/ folder to your hosting');
    });

    archive.on('error', (err) => {
      throw err;
    });

    archive.pipe(output);
    archive.directory(deployDir, false);
    archive.finalize();

  } catch (error) {
    console.error('❌ Error creating deployment package:', error.message);
    process.exit(1);
  }
}

createDeploymentPackage();