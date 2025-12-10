// scripts/generate-hash.js - RUN THIS
const bcrypt = require("bcryptjs");

async function generateHash() {
  const password = "password123";

  console.log("🔑 Generating bcrypt hash for password:", password);
  console.log("=".repeat(50));

  // Generate 3 different hashes to be sure
  console.log("\n🔄 Generating hashes...");

  const hash1 = await bcrypt.hash(password, 12);
  const hash2 = await bcrypt.hash(password, 12);
  const hash3 = await bcrypt.hash(password, 12);

  console.log("\n✅ HASH 1:");
  console.log(hash1);
  console.log("Length:", hash1.length);

  console.log("\n✅ HASH 2:");
  console.log(hash2);
  console.log("Length:", hash2.length);

  console.log("\n✅ HASH 3:");
  console.log(hash3);
  console.log("Length:", hash3.length);

  // Test each hash
  console.log("\n🔍 Verifying hashes:");
  console.log("Hash 1 valid?", await bcrypt.compare(password, hash1));
  console.log("Hash 2 valid?", await bcrypt.compare(password, hash2));
  console.log("Hash 3 valid?", await bcrypt.compare(password, hash3));

  // SQL commands
  console.log("\n📋 SQL UPDATE COMMANDS:");
  console.log(`-- Update all users
UPDATE users SET password_hash = '${hash1}' WHERE id > 0;`);

  console.log(`\n-- Or update admin only
UPDATE users SET password_hash = '${hash1}' WHERE email = 'admin@digitallibrary.local';`);
}

generateHash().catch(console.error);
