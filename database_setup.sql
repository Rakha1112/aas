-- HAPUS DAN BUAT ULANG DATABASE

DROP DATABASE IF EXISTS digital_library;

CREATE DATABASE digital_library;

USE digital_library;

-- BUAT TABEL ROLES

CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO roles (name) VALUES 
('admin'), ('guru'), ('siswa'), ('umum');

-- BUAT TABEL USERS

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    nip VARCHAR(32) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT DEFAULT 4,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- BUAT TABEL BOOK CATEGORIES
CREATE TABLE book_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO book_categories (name, slug, description) VALUES
('Teknologi', 'teknologi', 'Buku tentang teknologi, programming, dan IT'),
('Sejarah', 'sejarah', 'Buku sejarah Indonesia dan dunia'),
('Sains', 'sains', 'Buku sains, fisika, kimia, biologi'),
('Fiksi', 'fiksi', 'Novel, cerita pendek, dan fiksi lainnya');

-- BUAT TABEL BOOKS
CREATE TABLE books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    isbn VARCHAR(20) UNIQUE,
    category_id INT,
    description TEXT,
    cover_url VARCHAR(500),
    total_stock INT DEFAULT 0,
    available_stock INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES book_categories(id)
);

-- INSERT SAMPLE BOOKS
INSERT INTO books (title, author, isbn, category_id, description, total_stock, available_stock, rating) VALUES
('Pemrograman JavaScript Modern', 'Kyle Simpson', '978-1491927281', 1, 
 'Panduan komprehensif tentang JavaScript ES6+', 5, 5, 4.8),
('Sejarah Indonesia Merdeka', 'Slamet Muljana', '978-6020501234', 2,
 'Kisah lengkap perjuangan kemerdekaan Indonesia', 4, 4, 4.5),
('Fisika Dasar untuk Pemula', 'Albert Einstein', '978-6020501235', 3,
 'Pengantar konsep dasar fisika kuantum', 6, 6, 4.9),
('Laskar Pelangi', 'Andrea Hirata', '978-6020501236', 4,
 'Novel semi-autobiografi tentang perjuangan anak-anak Indonesia', 7, 7, 4.8);

-- BUAT TABEL BORROW REQUESTS
CREATE TABLE borrow_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_by INT NULL,
    approved_at TIMESTAMP NULL,
    picked_up_at TIMESTAMP NULL,
    borrow_start TIMESTAMP NULL,
    borrow_end TIMESTAMP NULL,
    returned_at TIMESTAMP NULL,
    status ENUM('pending','approved','rejected','active','completed','overdue','cancelled') DEFAULT 'pending',
    fine_amount DECIMAL(10,2) DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- INSERT USERS DENGAN HASH YANG BENAR
-- HASH INI UNTUK: password123
-- Generated dengan: bcrypt.hash('password123', 12)
-- Hash yang sudah diverifikasi: $2b$12$v/nWtvmZ5M5/xzcQ.CNlgeg74YHP5tgNHynQf/LPh27dZCoje8xYW

INSERT INTO users (name, email, nip, password_hash, role_id) VALUES
('Administrator', 'admin@test.com', 'ADM001', 
 '$2b$12$v/nWtvmZ5M5/xzcQ.CNlgeg74YHP5tgNHynQf/LPh27dZCoje8xYW', 1),

('Guru Test', 'guru@test.com', 'GUR001',
 '$2b$12$v/nWtvmZ5M5/xzcQ.CNlgeg74YHP5tgNHynQf/LPh27dZCoje8xYW', 2),

('Siswa Test', 'siswa@test.com', '20220001',
 '$2b$12$v/nWtvmZ5M5/xzcQ.CNlgeg74YHP5tgNHynQf/LPh27dZCoje8xYW', 3);

-- VERIFIKASI
SELECT * FROM users;
SELECT * FROM books;

