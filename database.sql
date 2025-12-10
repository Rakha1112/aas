-- ============================================================================
-- Digital Library — Full-Stack Database Schema
-- Engine: MySQL 8.0+ (InnoDB), charset utf8mb4
-- Spec: Complete CRUD, role-based access, borrow management, fines, promotions
-- ============================================================================

SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `digital_library` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `digital_library`;

-- ============================================================================
-- 1. ROLES TABLE
-- ============================================================================
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(50) NOT NULL UNIQUE,
	`description` VARCHAR(255) NULL,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` (`name`,`description`) VALUES
('admin', 'Administrator — full system access'),
('guru', 'Teacher — approve/reject borrow requests'),
('siswa', 'Student — registered with NIPD'),
('umum', 'General User — registered with email');

-- ============================================================================
-- 2. USERS TABLE
-- ============================================================================
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (a
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(255) NOT NULL,
	`email` VARCHAR(255) NULL UNIQUE,
	`nipd` VARCHAR(32) NULL UNIQUE,
	`password_hash` VARCHAR(255) NULL,
	`profile_photo` VARCHAR(500) NULL,
	`role_id` INT UNSIGNED NOT NULL DEFAULT 4,
	`status` ENUM('active','inactive','banned') NOT NULL DEFAULT 'active',
	`last_login_at` TIMESTAMP NULL,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `ux_users_email` (`email`),
	UNIQUE KEY `ux_users_nipd` (`nipd`),
	KEY `ix_users_role` (`role_id`),
	KEY `ix_users_status` (`status`),
	CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 3. BOOK CATEGORIES TABLE
-- ============================================================================
DROP TABLE IF EXISTS `book_categories`;
CREATE TABLE `book_categories` (
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(120) NOT NULL,
	`slug` VARCHAR(150) NOT NULL UNIQUE,
	`description` TEXT NULL,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `ix_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `book_categories` (`name`,`slug`,`description`) VALUES
('Teknologi', 'teknologi', 'Buku tentang teknologi, programming, dan IT'),
('Sejarah', 'sejarah', 'Buku sejarah Indonesia dan dunia'),
('Sains', 'sains', 'Buku sains, fisika, kimia, biologi'),
('Fiksi', 'fiksi', 'Novel, cerita pendek, dan fiksi lainnya'),
('Referensi', 'referensi', 'Kamus, ensiklopedia, dan buku referensi'),
('Pelajaran', 'pelajaran', 'Buku pelajaran sekolah dan universitas');

-- ============================================================================
-- 4. BOOKS TABLE
-- ============================================================================
DROP TABLE IF EXISTS `books`;
CREATE TABLE `books` (
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`title` VARCHAR(255) NOT NULL,
	`author` VARCHAR(255) NULL,
	`isbn` VARCHAR(20) NULL UNIQUE,
	`category_id` INT UNSIGNED NOT NULL,
	`description` LONGTEXT NULL,
	`cover_url` VARCHAR(500) NULL,
	`total_stock` INT NOT NULL DEFAULT 0,
	`available_stock` INT NOT NULL DEFAULT 0,
	`rating` DECIMAL(3,2) NULL DEFAULT 0.00,
	`views` INT UNSIGNED NOT NULL DEFAULT 0,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `ix_books_category` (`category_id`),
	KEY `ix_books_title` (`title`),
	KEY `ix_books_author` (`author`),
	FULLTEXT KEY `ft_books_search` (`title`,`author`,`description`),
	CONSTRAINT `fk_books_category` FOREIGN KEY (`category_id`) REFERENCES `book_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 5. BORROW REQUESTS TABLE (main borrow/loan tracking)
-- ============================================================================
DROP TABLE IF EXISTS `borrow_requests`;
CREATE TABLE `borrow_requests` (
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`user_id` INT UNSIGNED NOT NULL,
	`book_id` INT UNSIGNED NOT NULL,
	`request_date` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`approved_by` INT UNSIGNED NULL,
	`approved_at` TIMESTAMP NULL,
	`picked_up_at` TIMESTAMP NULL,
	`borrow_start` TIMESTAMP NULL,
	`borrow_end` TIMESTAMP NULL,
	`returned_at` TIMESTAMP NULL,
	`status` ENUM('pending','approved','rejected','active','completed','overdue','cancelled') NOT NULL DEFAULT 'pending',
	`fine_amount` DECIMAL(10,2) NULL DEFAULT 0.00,
	`notes` TEXT NULL,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `ix_borrow_user` (`user_id`),
	KEY `ix_borrow_book` (`book_id`),
	KEY `ix_borrow_status` (`status`),
	KEY `ix_borrow_approved_by` (`approved_by`),
	KEY `ix_borrow_request_date` (`request_date`),
	CONSTRAINT `fk_borrow_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
	CONSTRAINT `fk_borrow_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
	CONSTRAINT `fk_borrow_approved_by` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 6. TRANSACTIONS TABLE (fines, payments, refunds)
-- ============================================================================
DROP TABLE IF EXISTS `transactions`;
CREATE TABLE `transactions` (
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`borrow_request_id` INT UNSIGNED NULL,
	`user_id` INT UNSIGNED NOT NULL,
	`amount` DECIMAL(10,2) NOT NULL,
	`type` ENUM('fine','payment','refund') NOT NULL,
	`description` VARCHAR(255) NULL,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `ix_transaction_user` (`user_id`),
	KEY `ix_transaction_borrow` (`borrow_request_id`),
	KEY `ix_transaction_type` (`type`),
	KEY `ix_transaction_created` (`created_at`),
	CONSTRAINT `fk_transaction_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
	CONSTRAINT `fk_transaction_borrow` FOREIGN KEY (`borrow_request_id`) REFERENCES `borrow_requests` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 7. PROMOTIONS TABLE
-- ============================================================================
DROP TABLE IF EXISTS `promotions`;
CREATE TABLE `promotions` (
	`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
	`title` VARCHAR(255) NOT NULL,
	`description` TEXT NULL,
	`image_url` VARCHAR(500) NULL,
	`link` VARCHAR(500) NULL,
	`start_date` TIMESTAMP NULL,
	`end_date` TIMESTAMP NULL,
	`active` TINYINT(1) NOT NULL DEFAULT 1,
	`display_order` INT NOT NULL DEFAULT 0,
	`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `ix_promotions_active` (`active`),
	KEY `ix_promotions_display` (`display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED DATA: Default Users (admin, guru, siswa samples)
-- ============================================================================
-- NOTE: password_hash values are NULL — use scripts/set_password.js to set bcrypt hashes
-- Or set directly: UPDATE users SET password_hash = '$2a$12$...' WHERE id = 1;

INSERT INTO `users` (`name`,`email`,`nipd`,`password_hash`,`role_id`,`status`) VALUES
-- Admin (role_id = 1)
('Admin Perpustakaan', 'admin@digitallibrary.local', NULL, NULL, 1, 'active'),
-- Guru (role_id = 2)
('Guru Bahasa Indonesia', 'guru1@school.com', '198012345678', NULL, 2, 'active'),
('Guru Matematika', 'guru2@school.com', '198512346789', NULL, 2, 'active'),
-- Siswa (role_id = 3)
('Budi Santoso', 'budi@siswa.example.com', '20220001', NULL, 3, 'active'),
('Siti Nurhaliza', 'siti@siswa.example.com', '20220002', NULL, 3, 'active'),
-- Umum (role_id = 4)
('John Doe', 'john@example.com', NULL, NULL, 4, 'active'),
('Jane Smith', 'jane@example.com', NULL, NULL, 4, 'active');

-- ============================================================================
-- SEED DATA: Books
-- ============================================================================
INSERT INTO `books` (`title`,`author`,`isbn`,`category_id`,`description`,`cover_url`,`total_stock`,`available_stock`,`rating`) VALUES
('Pemrograman JavaScript Modern', 'Kyle Simpson', '978-1491927281', 1, 
 'Panduan komprehensif tentang JavaScript ES6+ dengan contoh real-world dan best practices.', 
 NULL, 5, 5, 4.8),

('Belajar React: Panduan Lengkap', 'Dan Abramov', '978-1491927283', 1,
 'Tutorial mendalam tentang React, hooks, context API, dan state management.', 
 NULL, 3, 3, 4.7),

('Sejarah Indonesia Merdeka 1945-2024', 'Slamet Muljana', '978-6020501234', 2,
 'Kisah lengkap perjuangan kemerdekaan dan perjalanan bangsa Indonesia.',
 NULL, 4, 4, 4.5),

('Fisika Dasar untuk Pemula', 'Albert Einstein', '978-6020501235', 3,
 'Pengantar konsep dasar fisika kuantum dan relativitas dengan visualisasi interaktif.',
 NULL, 6, 6, 4.9),

('Kimia Organik Lanjutan', 'Richard E. Clayden', '978-0199655007', 3,
 'Buku referensi kimia organik dengan mekanisme reaksi detail dan aplikasi industri.',
 NULL, 2, 2, 4.6),

('The Silent Patient', 'Alex Michaelides', '978-0062661080', 4,
 'Novel thriller psikologis dengan twist ending yang mengejutkan.',
 NULL, 5, 5, 4.4),

('Laskar Pelangi', 'Andrea Hirata', '978-6020501236', 4,
 'Novel semi-autobiografi tentang perjuangan anak-anak Indonesia.',
 NULL, 7, 7, 4.8),

('Kamus Besar Bahasa Indonesia', 'Departemen Pendidikan', '978-6020501237', 5,
 'Referensi lengkap bahasa Indonesia dengan definisi, etimologi, dan contoh penggunaan.',
 NULL, 3, 3, 4.2),

('Matematika SMA Kelas XII', 'Tim Kurikulum Nasional', '978-6020501238', 6,
 'Buku pelajaran matematika tingkat akhir sekolah menengah atas.',
 NULL, 10, 10, 4.3),

('Biologi Umum', 'Campbell & Reece', '978-0321558237', 3,
 'Textbook biologi modern dengan penjelasan cellular, genetics, dan ecology.',
 NULL, 4, 4, 4.7);

-- ============================================================================
-- SEED DATA: Sample Borrow Request
-- ============================================================================
INSERT INTO `borrow_requests` (`user_id`, `book_id`, `status`, `request_date`) VALUES
(4, 1, 'pending', NOW()),
(5, 3, 'approved', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- ============================================================================
-- SEED DATA: Sample Promotions
-- ============================================================================
INSERT INTO `promotions` (`title`, `description`, `image_url`, `link`, `start_date`, `end_date`, `active`, `display_order`) VALUES
('Promo Buku Teknologi 50% OFF', 'Dapatkan diskon hingga 50% untuk semua buku teknologi dan programming hingga akhir bulan!', NULL, '/books?category=teknologi', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 1, 1),
('Buku Baru: Koleksi Terbaru Masuk', 'Kami telah menambahkan 15 judul buku baru. Jangan lewatkan koleksi terbaru kami!', NULL, '/books?sort=newest', NOW(), DATE_ADD(NOW(), INTERVAL 60 DAY), 1, 2),
('Member Baru: Gratis Buku Pertama', 'Sebagai member baru, dapatkan satu buku gratis untuk peminjaman pertama Anda!', NULL, '/register', NOW(), DATE_ADD(NOW(), INTERVAL 45 DAY), 1, 3);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- End of Database Schema
-- ============================================================================
-- 
-- To set password hashes for users, use one of these methods:
--
-- 1. Via Node.js script (recommended):
--    node scripts/set_password.js --email admin@digitallibrary.local --password your_password
--
-- 2. Or direct SQL (use bcrypt hash):
--    UPDATE users SET password_hash = '$2a$12$...' WHERE email = 'admin@digitallibrary.local';
--
-- Default credentials (before setting passwords):
-- - Admin: admin@digitallibrary.local / (no password set)
-- - Guru 1: guru1@school.com / NIPD 198012345678 / (no password set)
-- - Siswa 1: budi@siswa.example.com / NIPD 20220001 / (no password set)
--
-- ============================================================================

