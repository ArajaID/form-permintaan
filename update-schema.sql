-- ====================================================================
-- SAFE SCHEMA MIGRATION / UPDATE SCRIPT FOR MARIA DB & MYSQL
-- Jalankan file ini di MariaDB/MySQL untuk menambahkan kolom baru
-- ke database yang sudah ada TANPA MENGHAPUS DATA LAMA.
-- ====================================================================

USE `form_permintaan`;

-- 1. Update tabel items (Tambah kolom category)
ALTER TABLE `items` ADD COLUMN IF NOT EXISTS `category` ENUM('ga', 'purchasing') NOT NULL DEFAULT 'ga';

-- 2. Update tabel requests (Tambah penyerahan barang & status diserahkan)
ALTER TABLE `requests` MODIFY COLUMN `status` ENUM('menunggu', 'disetujui', 'diserahkan', 'ditolak') NOT NULL DEFAULT 'menunggu';
ALTER TABLE `requests` ADD COLUMN IF NOT EXISTS `handed_over_by` VARCHAR(255) NULL;
ALTER TABLE `requests` ADD COLUMN IF NOT EXISTS `handed_over_at` TIMESTAMP NULL;
ALTER TABLE `requests` ADD COLUMN IF NOT EXISTS `handover_note` TEXT NULL;

-- 3. Update tabel request_items (Tambah kuantitas terealisasi)
ALTER TABLE `request_items` ADD COLUMN IF NOT EXISTS `realized_quantity` INT NULL;

-- 4. Update tabel users (Tambah NIK, username, & role GA/Purchasing/Admin)
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `nik` VARCHAR(50) NULL;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `username` VARCHAR(255) NULL;
ALTER TABLE `users` MODIFY COLUMN `role` ENUM('leader', 'supervisor', 'plant_manager', 'ga', 'purchasing', 'admin') NOT NULL DEFAULT 'leader';

-- 5. Foreign Key Constraints (opsional / aman jika sudah ada)
-- Perbaiki penyerahan barang foreign key jika belum ada
SET foreign_key_checks = 0;
ALTER TABLE `requests` ADD CONSTRAINT `requests_handed_over_by_users_id_fk` FOREIGN KEY IF NOT EXISTS (`handed_over_by`) REFERENCES `users`(`id`) ON DELETE SET NULL;
SET foreign_key_checks = 1;
