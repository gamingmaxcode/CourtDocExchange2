-- SIMPERA Database Setup Script
-- Jalankan script ini di PostgreSQL database hosting Anda

-- Create database (jika belum ada)
-- CREATE DATABASE simpera_production;

-- Connect to the database
-- \c simpera_production;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    full_name TEXT,
    email TEXT,
    unit TEXT,
    role VARCHAR CHECK (role IN ('admin', 'pa_tutuyan', 'pemda_boltim')) NOT NULL,
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    uploader_id VARCHAR NOT NULL REFERENCES users(id),
    files JSONB NOT NULL,
    case_classification VARCHAR CHECK (case_classification IN ('cerai_talak', 'cerai_gugat', 'dispensasi_kawin', 'itsbat_nikah')) NOT NULL,
    case_number TEXT NOT NULL,
    plaintiff TEXT NOT NULL,
    defendant TEXT NOT NULL,
    involved_asn JSONB NOT NULL,
    verdict TEXT,
    bht_date TEXT,
    status VARCHAR CHECK (status IN ('pending', 'sent', 'received', 'processed')) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id VARCHAR NOT NULL REFERENCES users(id),
    recipient_id VARCHAR NOT NULL REFERENCES users(id),
    type VARCHAR CHECK (type IN ('document', 'notification', 'divorce_permit')) NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority VARCHAR CHECK (priority IN ('normal', 'penting', 'mendesak')) DEFAULT 'normal',
    attachments JSONB,
    document_id VARCHAR REFERENCES documents(id),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id VARCHAR NOT NULL REFERENCES users(id),
    recipient_id VARCHAR NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create asn_permits table
CREATE TABLE IF NOT EXISTS asn_permits (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    uploader_id VARCHAR NOT NULL REFERENCES users(id),
    full_name TEXT NOT NULL,
    nip TEXT NOT NULL,
    birth_place TEXT NOT NULL,
    birth_date TEXT NOT NULL,
    work_unit TEXT NOT NULL,
    position TEXT NOT NULL,
    files JSONB,
    status VARCHAR CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create ptsp_meetings table
CREATE TABLE IF NOT EXISTS ptsp_meetings (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    zoom_link TEXT NOT NULL,
    scheduled_at TIMESTAMP NOT NULL,
    created_by_id VARCHAR NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create asn_documents table
CREATE TABLE IF NOT EXISTS asn_documents (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    uploader_id VARCHAR NOT NULL REFERENCES users(id),
    type VARCHAR CHECK (type IN ('surat_keterangan', 'izin_cerai')) NOT NULL,
    asn_name TEXT,
    nip_asn TEXT,
    keterangan TEXT,
    nama_lengkap TEXT,
    nip TEXT,
    tempat_lahir TEXT,
    tanggal_lahir TEXT,
    satuan_kerja TEXT,
    jabatan TEXT,
    tanggal_bht TEXT,
    files JSONB,
    status VARCHAR CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create system_settings table
CREATE TABLE IF NOT EXISTS system_settings (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR REFERENCES users(id),
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    ip_address TEXT,
    created_at TIMESTAMP DEFAULT now() NOT NULL
);

-- Insert default users
INSERT INTO users (id, username, password, full_name, role) VALUES 
    ('admin-demo', 'admin', '$scrypt$N=16384,r=8,p=1$salt$hash', 'Administrator', 'admin'),
    ('pa-tutuyan-demo', 'patutuyan', '$scrypt$N=16384,r=8,p=1$salt$hash', 'PA Tutuyan', 'pa_tutuyan'),
    ('pemda-demo', 'pemda', '$scrypt$N=16384,r=8,p=1$salt$hash', 'Pemda Boltim', 'pemda_boltim')
ON CONFLICT (username) DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_documents_uploader ON documents(uploader_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_chat_messages_recipient ON chat_messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);

-- Grant permissions (adjust as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;