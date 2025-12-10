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
      "Usage: node scripts/check_login.js --email <email> --password <password> OR --nip <nip> --password <password>"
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
      query = `SELECT u.* FROM users u WHERE u.email = ? LIMIT 1`;
      params = [email];
    } else {
      query = `SELECT u.* FROM users u WHERE u.nip = ? LIMIT 1`;
      params = [nip];
    }

    console.log("Running query:", query, params);
    const [rows] = await pool.execute(query, params);
    const user = rows[0];

    if (!user) {
      console.log("Result: user not found");
      process.exit(2);
    }

    console.log("Found user:", {
      id: user.id,
      email: user.email,
      nip: user.nip,
      status: user.status,
    });
    console.log(
      "Stored password_hash (prefix):",
      String(user.password_hash).slice(0, 30)
    );

    const isValid = await bcrypt.compare(password, user.password_hash);
    console.log("Password match:", isValid);

    if (!isValid) process.exit(3);
    process.exit(0);
  } catch (err) {
    console.error("Error checking login:", err);
    process.exit(4);
  } finally {
    await pool.end();
  }
}

main();
