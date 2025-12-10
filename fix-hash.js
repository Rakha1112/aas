// fix-hash.js
const bcrypt = require("bcryptjs");

async function main() {
  console.log("🔑 GENERATING CORRECT HASH FOR: password123");
  console.log("=".repeat(60));

  // Generate proper hash
  const password = "password123";
  const hash = await bcrypt.hash(password, 12);

  console.log("\n✅ CORRECT HASH:");
  console.log(hash);
  console.log("\n📏 Hash length:", hash.length);
  console.log("🔤 Starts with:", hash.substring(0, 7));

  // Verify
  const valid = await bcrypt.compare(password, hash);
  console.log('\n✅ Verification with "password123":', valid);

  // Also test common mistakes
  console.log("\n🔍 Testing common mistakes:");
  console.log(
    '"Password123" (capital P):',
    await bcrypt.compare("Password123", hash)
  );
  console.log(
    '"password123 " (with space):',
    await bcrypt.compare("password123 ", hash)
  );
  console.log(
    '" password123" (space before):',
    await bcrypt.compare(" password123", hash)
  );
  console.log('"password":', await bcrypt.compare("password", hash));
  console.log('"password1234":', await bcrypt.compare("password1234", hash));

  // SQL commands
  console.log("\n" + "=".repeat(60));
  console.log("📋 SQL COMMANDS TO RUN IN phpMyAdmin:");
  console.log("\n-- Option 1: Update all users");
  console.log(`UPDATE users SET password_hash = '${hash}' WHERE id > 0;`);

  console.log("\n-- Option 2: Create new test user");
  console.log(`INSERT INTO users (name, email, nip, password_hash, role_id, status) VALUES
('Test Admin', 'testadmin@test.com', 'TEST999', '${hash}', 1, 'active');`);

  console.log("\n-- Option 3: Reset database");
  console.log(`DROP DATABASE IF EXISTS digital_library;
CREATE DATABASE digital_library;
USE digital_library;

CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO roles (name) VALUES ('admin'), ('petugas'), ('siswa'), ('umum');

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    nip VARCHAR(32) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT DEFAULT 4,
    status VARCHAR(20) DEFAULT 'active'
);

INSERT INTO users (name, email, nip, password_hash, role_id) VALUES
('Admin Fixed', 'admin@fixed.com', 'FIX001', '${hash}', 1),
('Petugas Fixed', 'petugas@fixed.com', 'FIX002', '${hash}', 2),
('Siswa Fixed', 'siswa@fixed.com', '20229999', '${hash}', 3);`);
}

main().catch(console.error);
