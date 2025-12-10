// scripts/fix-passwords.js
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

async function fixPasswords() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "digital_library",
  });

  const password = "password123";
  const hash = await bcrypt.hash(password, 12);

  console.log("🔑 Generated hash:", hash);
  console.log("Hash length:", hash.length);

  // Update semua users
  const [result] = await connection.execute(
    "UPDATE users SET password_hash = ?",
    [hash]
  );

  console.log(`✅ Updated ${result.affectedRows} users`);

  // Verify
  const [users] = await connection.execute(
    "SELECT email, password_hash FROM users"
  );

  for (const user of users) {
    const isValid = await bcrypt.compare(password, user.password_hash);
    console.log(`${user.email}: ${isValid ? "✅" : "❌"}`);
  }

  await connection.end();
}

fixPasswords().catch(console.error);
