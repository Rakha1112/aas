const bcrypt = require("bcryptjs");

async function generateHash() {
  const password = "password123"; // Password default untuk semua user
  const hash = await bcrypt.hash(password, 12);

  console.log("====================================");
  console.log("Password: password123");
  console.log("Hash:", hash);
  console.log("====================================\n");

  // Cek verifikasi
  const isValid = await bcrypt.compare(password, hash);
  console.log("✅ Hash valid untuk password123?", isValid);

  // Test beberapa password
  console.log("\n🔍 Testing other passwords:");
  console.log(
    "❌ password1234 valid?",
    await bcrypt.compare("password1234", hash)
  );
  console.log(
    "❌ Password123 valid?",
    await bcrypt.compare("Password123", hash)
  );
  console.log("❌ admin123 valid?", await bcrypt.compare("admin123", hash));

  // Copy-paste ready SQL
  console.log("\n📋 SQL UPDATE READY-TO-USE:");
  console.log(`
UPDATE users 
SET password_hash = '${hash}'
WHERE email IN (
    'admin@library.com',
    'guru1@school.com', 
    'guru2@school.com',
    'guru3@school.com',
    'guru4@school.com'
);
    `);

  console.log("\n📋 SQL INSERT READY-TO-USE:");
  console.log(`
-- Hapus dulu data lama (optional)
DELETE FROM users;

-- Insert dengan hash yang benar
INSERT INTO users (email, nip, name, password_hash, role_id, phone, address, bio) VALUES
-- Admin (password: password123)
('admin@library.com', 'ADM001', 'Admin Utama', '${hash}', 1, '081234567890', 'Jl. Admin No. 1', 'Administrator utama sistem'),
-- Guru (password: password123)
('guru1@school.com', '198012345678', 'Budi Santoso', '${hash}', 2, '081234567891', 'Jl. Guru No. 1', 'Guru Matematika dengan 10 tahun pengalaman'),
('guru2@school.com', '198112345679', 'Siti Aminah', '${hash}', 2, '081234567892', 'Jl. Guru No. 2', 'Guru Bahasa Indonesia'),
('guru3@school.com', '198212345680', 'Ahmad Fauzi', '${hash}', 2, '081234567893', 'Jl. Guru No. 3', 'Guru IPA'),
('guru4@school.com', '198312345681', 'Rina Wijaya', '${hash}', 2, '081234567894', 'Jl. Guru No. 4', 'Guru Bahasa Inggris');
    `);
}

generateHash().catch(console.error);
