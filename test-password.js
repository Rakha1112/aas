// test-password.js
const bcrypt = require("bcryptjs");

async function test() {
  // Hash yang akan kita gunakan
  const hash =
    "$2a$12$rY7uX9w5z3a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3";
  const password = "password123";

  console.log("🔍 Testing password hash...");
  console.log("Password:", password);
  console.log("Hash:", hash.substring(0, 30) + "...");
  console.log("Hash length:", hash.length);

  const valid = await bcrypt.compare(password, hash);
  console.log("✅ Valid?", valid);

  // Jika tidak valid, generate baru
  if (!valid) {
    console.log("\n🔄 Generating new hash...");
    const newHash = await bcrypt.hash(password, 12);
    console.log("New hash:", newHash);
    console.log("New hash length:", newHash.length);

    // Test new hash
    const newValid = await bcrypt.compare(password, newHash);
    console.log("New hash valid?", newValid);

    console.log("\n📋 SQL UPDATE:");
    console.log(`UPDATE users SET password_hash = '${newHash}' WHERE id > 0;`);
  }
}

test().catch(console.error);
