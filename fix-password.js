// fix-passwords.js
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

async function fixPasswords() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "digital_library",
  });

  const newPassword = "password123";
  const hash = await bcrypt.hash(newPassword, 12);

  console.log("🔑 New hash:", hash);

  const [result] = await connection.execute(
    `UPDATE users SET password_hash = ? WHERE email LIKE '%@school.com' OR email = 'admin@library.com'`,
    [hash]
  );

  console.log(`✅ Updated ${result.affectedRows} users`);

  // Verify
  const [users] = await connection.execute(
    `SELECT email, password_hash FROM users`
  );

  for (const user of users) {
    const isValid = await bcrypt.compare(newPassword, user.password_hash);
    console.log(`${user.email}: ${isValid ? "✅" : "❌"}`);
  }

  await connection.end();
}

fixPasswords().catch(console.error);
