# Panduan Khusus cPanel - SIMPERA Deployment

## 🎯 Langkah Spesifik untuk cPanel

### 1. Setup Node.js di cPanel

1. **Login ke cPanel**
2. **Cari "Node.js Selector"** atau "Node.js Apps"
3. **Create Node.js App:**
   - Node.js Version: pilih v18.x atau v20.x
   - Application Mode: Production
   - Application Root: `public_html` (atau subfolder domain)
   - Application URL: kosongkan atau sesuai subdomain
   - Startup File: `server/index.js`

### 2. Setup Database PostgreSQL

1. **Di cPanel, buka "PostgreSQL Databases"**
2. **Create New Database:**
   - Database Name: `cpanel_simpera` (prefix otomatis ditambahkan)
3. **Create Database User:**
   - Username: `simpera_user`
   - Password: [password aman]
4. **Add User to Database** dengan privilege ALL

### 3. Upload dan Konfigurasi File

#### Upload Melalui File Manager:
1. **Buka File Manager di cPanel**
2. **Navigate ke public_html**
3. **Upload file ZIP dari build** atau upload manual:
   ```
   public_html/
   ├── server/           (folder server aplikasi)
   ├── shared/           (folder shared schemas)
   ├── public/           (folder frontend build)
   ├── uploads/          (folder untuk file upload)
   ├── package.json      (dependencies production)
   ├── .env              (environment variables)
   └── .htaccess         (apache configuration)
   ```

#### Buat File .env di cPanel:
```bash
# Database dari cPanel (sesuaikan dengan info cPanel Anda)
DATABASE_URL=postgresql://cpanel_username_simpera_user:password@localhost:5432/cpanel_username_simpera

# App Configuration
NODE_ENV=production
PORT=3000
SESSION_SECRET=ganti-dengan-string-rahasia-anda-yang-panjang-dan-acak

# Domain Configuration (sesuaikan dengan domain Anda)
APP_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com

# Upload Configuration
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760
```

### 4. Install Dependencies via Terminal

1. **Buka Terminal di cPanel**
2. **Navigate ke aplikasi:**
   ```bash
   cd public_html
   ```
3. **Install dependencies:**
   ```bash
   source /home/username/nodevenv/public_html/18/bin/activate
   npm install --production
   ```

### 5. Setup Database via phpPgAdmin

1. **Buka phpPgAdmin di cPanel**
2. **Login dengan credentials database**
3. **Import file database-setup.sql**
4. **Atau jalankan SQL manual:**
   ```sql
   -- Copy paste isi dari database-setup.sql
   ```

### 6. Start Aplikasi di cPanel

#### Metode 1: Node.js Selector
1. **Kembali ke Node.js Selector**
2. **Klik "Restart" pada aplikasi**
3. **Pastikan status "Running"**

#### Metode 2: Terminal dengan PM2
```bash
# Install PM2 lokal
npm install pm2

# Start dengan PM2
npx pm2 start ecosystem.config.js --env production

# Cek status
npx pm2 list
```

### 7. Konfigurasi Domain di cPanel

1. **Jika menggunakan subdomain:**
   - Buka "Subdomains"
   - Create subdomain: `simpera.yourdomain.com`
   - Document Root: `public_html/simpera`

2. **Jika menggunakan domain utama:**
   - Upload ke `public_html`
   - Pastikan .htaccess sudah di public/

### 8. SSL Setup di cPanel

1. **Buka "SSL/TLS"**
2. **Let's Encrypt:**
   - Pilih domain
   - Enable "Force HTTPS Redirect"
3. **Update .env setelah SSL aktif:**
   ```bash
   APP_URL=https://yourdomain.com
   CORS_ORIGIN=https://yourdomain.com
   ```

## 🔧 cPanel Specific Commands

### File Permissions via File Manager:
1. **Select folder uploads/**
2. **Permissions -> 755**
3. **Select semua file di public/**
4. **Permissions -> 644**

### Environment Variables via Terminal:
```bash
# Set NODE_ENV
export NODE_ENV=production

# Load Node.js environment
source /home/username/nodevenv/public_html/18/bin/activate

# Start aplikasi
npm start
```

## 📋 cPanel Troubleshooting

### Problem: "Cannot find module"
**Solution:**
```bash
cd public_html
source /home/username/nodevenv/public_html/18/bin/activate
npm install --production
```

### Problem: "Database connection failed"
**Solution:**
1. Cek di cPanel -> PostgreSQL Databases
2. Pastikan user assigned ke database
3. Update DATABASE_URL di .env dengan format cPanel:
   ```
   postgresql://cpanel_user_dbuser:password@localhost:5432/cpanel_user_dbname
   ```

### Problem: "Permission denied uploads"
**Solution:**
```bash
# Via terminal
chmod 755 uploads/
chmod 644 uploads/*

# Via File Manager: select folder -> Permissions -> 755
```

### Problem: "App not starting"
**Solution:**
1. **Cek Error Logs di cPanel**
2. **Node.js Selector -> View App Details**
3. **Terminal check:**
   ```bash
   cd public_html
   node server/index.js
   ```

## 🚀 Quick Deploy Checklist untuk cPanel

1. **✅ Setup Node.js App** (v18+, production mode)
2. **✅ Create PostgreSQL database & user**
3. **✅ Upload build files** ke public_html
4. **✅ Create .env** dengan database cPanel format
5. **✅ Install dependencies** via terminal
6. **✅ Import database** via phpPgAdmin
7. **✅ Set permissions** uploads/ = 755
8. **✅ Setup SSL** via Let's Encrypt
9. **✅ Start app** via Node.js Selector
10. **✅ Test** akses https://domain.com

## 📞 cPanel Specific Support

**Common cPanel Database Format:**
```
Database: cpanel_username_dbname
User: cpanel_username_dbuser
Host: localhost
Port: 5432 (default PostgreSQL)
```

**Node.js Environment Path:**
```
/home/username/nodevenv/public_html/18/bin/activate
```

**Log Locations:**
- Error Logs: cPanel -> Error Logs
- Access Logs: cPanel -> Raw Access Logs
- App Logs: Terminal -> `npx pm2 logs` (jika pakai PM2)