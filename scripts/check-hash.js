// scripts/check-hash.js
const bcrypt = require("bcryptjs");

async function checkHash() {
  const password = "password123";

  // Hash yang ada di database
  const dbHash =
    "$2a$12$4B3B2B1A0B9C8D7E6F5G4H3I2J1K0L9M8N7O6P5Q4R3S2T1U0V9W8X7Y6Z5";

  console.log("🔍 Checking password hash...");
  console.log("Password:", password);
  console.log("DB Hash:", dbHash);
  console.log("Hash length:", dbHash.length);

  // Cek apakah valid
  const isValid = await bcrypt.compare(password, dbHash);
  console.log("✅ Hash valid?", isValid);

  // Generate hash baru
  const newHash = await bcrypt.hash(password, 12);
  console.log("\n🆕 New hash (use this):");
  console.log(newHash);
  console.log("New hash length:", newHash.length);
}

checkHash().catch(console.error);
