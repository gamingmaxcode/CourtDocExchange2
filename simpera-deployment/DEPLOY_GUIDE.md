# Panduan Deploy SIMPERA ke cPanel Hosting

## 📋 Prerequisites
- Hosting dengan dukungan Node.js (minimal versi 18)
- PostgreSQL database
- cPanel access
- Domain yang sudah diarahkan ke hosting

## 🗃️ Persiapan File

### 1. File yang Perlu Disiapkan
Berikut file-file yang telah dibuat untuk deployment:

```
📁 Files untuk upload:
├── build.js (script build)
├── ecosystem.config.js (PM2 config)
├── env.example (template environment)
├── database-setup.sql (setup database)
├── public/.htaccess (konfigurasi Apache)
└── server/config/production.js (config production)
```

## 🚀 Langkah-langkah Deploy

### Step 1: Persiapan Database

1. **Login ke cPanel** hosting Anda
2. **Buka "PostgreSQL Databases"** atau "MySQL Databases" (sesuaikan dengan provider)
3. **Buat database baru:**
   - Database name: `simpera_production`
   - User: `simpera_user`
   - Password: [password aman]
4. **Import struktur database:**
   - Gunakan phpPgAdmin atau tools database
   - Import file `database-setup.sql`
5. **Catat connection string:**
   ```
   postgresql://simpera_user:password@localhost:5432/simpera_production
   ```

### Step 2: Setup Environment Variables

1. **Di cPanel, buka "Node.js Selector"**
2. **Pilih versi Node.js 18 atau lebih tinggi**
3. **Buat file .env di root aplikasi:**
   ```bash
   # Copy dari env.example dan sesuaikan
   DATABASE_URL=postgresql://simpera_user:password@localhost:5432/simpera_production
   NODE_ENV=production
   PORT=3000
   SESSION_SECRET=your-very-secure-session-secret-here
   APP_URL=https://yourdomain.com
   CORS_ORIGIN=https://yourdomain.com
   UPLOAD_DIR=uploads
   MAX_FILE_SIZE=10485760
   ```

### Step 3: Build dan Upload Aplikasi

1. **Di komputer lokal, jalankan build:**
   ```bash
   # Install dependencies jika belum
   npm install
   
   # Build aplikasi
   node build.js
   ```

2. **Upload ke hosting:**
   - Buka **File Manager** di cPanel
   - Upload semua file dari folder `dist/` ke `public_html/` atau folder domain
   - Pastikan struktur folder seperti ini:
   ```
   public_html/
   ├── server/
   ├── shared/
   ├── public/
   ├── uploads/
   ├── package.json
   ├── ecosystem.config.js
   └── .env
   ```

### Step 4: Install Dependencies

1. **Di cPanel, buka "Terminal"** atau gunakan SSH
2. **Navigate ke folder aplikasi:**
   ```bash
   cd public_html
   ```
3. **Install dependencies:**
   ```bash
   npm install --production
   ```

### Step 5: Setup File Permissions

1. **Set permission untuk folder uploads:**
   ```bash
   chmod 755 uploads/
   chmod 644 uploads/*
   ```

2. **Set permission untuk assets:**
   ```bash
   chmod 644 public/*
   chmod 755 public/
   ```

### Step 6: Konfigurasi Web Server

1. **Jika menggunakan Apache (standar cPanel):**
   - File `.htaccess` sudah dibuat di `public/`
   - Pastikan mod_rewrite aktif

2. **Jika menggunakan Nginx, tambahkan konfigurasi:**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
       
       location /uploads/ {
           alias /path/to/your/app/uploads/;
       }
   }
   ```

### Step 7: Start Aplikasi

1. **Menggunakan PM2 (recommended):**
   ```bash
   # Install PM2 global
   npm install -g pm2
   
   # Start aplikasi
   pm2 start ecosystem.config.js --env production
   
   # Setup auto-restart
   pm2 startup
   pm2 save
   ```

2. **Atau menggunakan Node.js langsung:**
   ```bash
   npm start
   ```

3. **Setup di cPanel Node.js Selector:**
   - Pilih aplikasi
   - Set startup file: `server/index.js`
   - Set environment: `production`

## 🔧 Konfigurasi SSL/HTTPS

1. **Di cPanel, buka "SSL/TLS"**
2. **Aktifkan "Let's Encrypt" atau upload certificate**
3. **Force HTTPS redirect**
4. **Update .env:**
   ```bash
   APP_URL=https://yourdomain.com
   CORS_ORIGIN=https://yourdomain.com
   ```

## 📝 Testing Deployment

1. **Akses aplikasi:** `https://yourdomain.com`
2. **Test login dengan akun default:**
   - Admin: `admin` / `admin123`
   - PA Tutuyan: `patutuyan` / `pa123`
   - Pemda: `pemda` / `pemda123`
3. **Test upload dokumen**
4. **Test notifikasi**

## 🔍 Troubleshooting

### Masalah Umum:

1. **"Cannot connect to database"**
   - Periksa DATABASE_URL di .env
   - Pastikan database dan user sudah dibuat
   - Cek firewall database

2. **"Permission denied" untuk upload**
   - Periksa permission folder uploads/
   - Pastikan web server memiliki write access

3. **"Module not found"**
   - Jalankan `npm install --production` lagi
   - Periksa versi Node.js

4. **"Port already in use"**
   - Ubah PORT di .env
   - Stop proses yang menggunakan port tersebut

### Monitoring:

1. **Lihat logs PM2:**
   ```bash
   pm2 logs simpera
   ```

2. **Monitor resource:**
   ```bash
   pm2 monit
   ```

3. **Restart aplikasi:**
   ```bash
   pm2 restart simpera
   ```

## 🔄 Update Aplikasi

1. **Build aplikasi baru:**
   ```bash
   node build.js
   ```

2. **Upload file yang berubah**

3. **Restart aplikasi:**
   ```bash
   pm2 restart simpera
   ```

## 🔒 Keamanan Production

1. **Ganti semua password default**
2. **Update SESSION_SECRET dengan string acak yang aman**
3. **Setup firewall untuk database**
4. **Enable fail2ban untuk SSH**
5. **Regular backup database dan files**

## 📞 Support

Jika mengalami masalah deployment:
1. Cek error logs di cPanel Error Logs
2. Cek PM2 logs: `pm2 logs`
3. Pastikan semua environment variables sudah benar
4. Verifikasi database connection

## ✅ Checklist Deployment

- [ ] Database PostgreSQL dibuat dan dikonfigurasi
- [ ] Environment variables sudah di-set
- [ ] Aplikasi berhasil di-build
- [ ] Files uploaded ke hosting
- [ ] Dependencies terinstall
- [ ] Permissions sudah benar
- [ ] SSL/HTTPS aktif
- [ ] Aplikasi berjalan dan dapat diakses
- [ ] Login test berhasil
- [ ] Upload test berhasil
- [ ] PM2 monitoring aktif