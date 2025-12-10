-- UPDATE PASSWORD HASH YANG BENAR UNTUK SEMUA USER
-- Hash untuk password: password123
-- Hash yang sudah diverifikasi: $2b$12$v/nWtvmZ5M5/xzcQ.CNlgeg74YHP5tgNHynQf/LPh27dZCoje8xYW

UPDATE users SET password_hash = '$2b$12$v/nWtvmZ5M5/xzcQ.CNlgeg74YHP5tgNHynQf/LPh27dZCoje8xYW' 
WHERE email IN ('admin@test.com', 'petugas@test.com', 'siswa@test.com');

-- VERIFIKASI
SELECT id, name, email, nip, LEFT(password_hash, 20) as hash_preview, role_id FROM users;

