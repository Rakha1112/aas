// verify-password.js
const bcrypt = require("bcryptjs");

async function verify() {
  const password = "password123";
  const dbHash = "$2a$12$QXV/5lTyjlZQ6PXE2pErou/OC1l4oInbUyI6lR9K/SP.WSfsdT7qK";

  console.log("🔍 Verifying password hash...");
  console.log("Password:", password);
  console.log("Hash:", dbHash);
  console.log("Hash length:", dbHash.length);

  const isValid = await bcrypt.compare(password, dbHash);
  console.log("✅ Password valid?", isValid);

  if (!isValid) {
    console.log("\n🔄 Generating new hash...");
    const newHash = await bcrypt.hash(password, 12);
    console.log("New hash:", newHash);
    console.log("New hash length:", newHash.length);

    console.log("\n📋 SQL UPDATE:");
    console.log(`UPDATE users SET password_hash = '${newHash}' WHERE id > 0;`);
  }
}

verify().catch(console.error);
