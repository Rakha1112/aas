const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

async function main() {
  const args = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      const key = args[i].replace(/^--/, "");
      opts[key] = args[i + 1];
      i++;
    }
  }

  const email = opts.email;
  const nip = opts.nip;
  const password = opts.password;

  if (!password || (!email && !nip)) {
    console.error(
      "Usage: node scripts/set_password.js --email <email> --password <password> OR --nip <nip> --password <password>"
    );
    process.exit(1);
  }

  const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "digital_library",
    waitForConnections: true,
    connectionLimit: 5,
  });

  try {
    let query = "";
    let params = [];
    if (email) {
      query = `SELECT id FROM users WHERE email = ? LIMIT 1`;
      params = [email];
    } else {
      query = `SELECT id FROM users WHERE nip = ? LIMIT 1`;
      params = [nip];
    }

    const [rows] = await pool.execute(query, params);
    const user = rows[0];
    if (!user) {
      console.error("User not found");
      process.exit(2);
    }

    const hash = await bcrypt.hash(password, 12);
    const updateQuery = email
      ? `UPDATE users SET password_hash = ? WHERE email = ?`
      : `UPDATE users SET password_hash = ? WHERE nip = ?`;

    const [res] = await pool.execute(updateQuery, [hash, email || nip]);

    console.log(`Updated user id=${user.id}. New password hash set.`);
    console.log("Generated hash prefix:", hash.slice(0, 30));
    process.exit(0);
  } catch (err) {
    console.error("Error updating password:", err);
    process.exit(4);
  } finally {
    await pool.end();
  }
}

main();
