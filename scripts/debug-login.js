// scripts/debug-login.js
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

async function debug() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "digital_library",
  });

  console.log("🔍 DEBUGGING LOGIN ISSUES");
  console.log("=".repeat(50));

  // Test 1: Check admin user
  console.log("\n1. CHECKING ADMIN USER:");
  const [adminRows] = await connection.execute(
    "SELECT * FROM users WHERE email = 'admin@digitallibrary.local'"
  );

  if (adminRows.length === 0) {
    console.log("❌ Admin user not found!");
  } else {
    const admin = adminRows[0];
    console.log(`✅ Admin found: ${admin.name}`);
    console.log(`   ID: ${admin.id}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   NIP: ${admin.nip}`);
    console.log(`   Role ID: ${admin.role_id}`);
    console.log(`   Status: ${admin.status}`);
    console.log(`   Password hash present: ${!!admin.password_hash}`);

    if (admin.password_hash) {
      console.log(`   Hash: ${admin.password_hash.substring(0, 30)}...`);
      console.log(`   Hash length: ${admin.password_hash.length}`);
      console.log(
        `   Hash starts with $2a$: ${admin.password_hash.startsWith("$2a$")}`
      );

      // Test password
      const valid = await bcrypt.compare("password123", admin.password_hash);
      console.log(
        `   Password 'password123' valid: ${valid ? "✅ YES" : "❌ NO"}`
      );

      // Also test with trim
      const validTrim = await bcrypt.compare(
        "password123 ",
        admin.password_hash
      );
      console.log(
        `   Password 'password123 ' (with space) valid: ${
          validTrim ? "✅ YES" : "❌ NO"
        }`
      );
    }
  }

  // Test 2: Check roles table
  console.log("\n2. CHECKING ROLES TABLE:");
  const [roles] = await connection.execute("SELECT * FROM roles");
  console.log(`Total roles: ${roles.length}`);
  roles.forEach((role) => {
    console.log(`   ${role.id}: ${role.name} - ${role.description}`);
  });

  // Test 3: Check all users
  console.log("\n3. CHECKING ALL USERS:");
  const [allUsers] = await connection.execute(`
    SELECT u.*, r.name as role_name 
    FROM users u 
    LEFT JOIN roles r ON u.role_id = r.id
  `);

  allUsers.forEach((user) => {
    console.log(`\n   👤 ${user.name}:`);
    console.log(`      Email: ${user.email}`);
    console.log(`      NIP: ${user.nip}`);
    console.log(`      Role: ${user.role_name}`);
    console.log(`      Status: ${user.status}`);
    console.log(`      Has password: ${!!user.password_hash}`);
  });

  await connection.end();
  console.log("\n" + "=".repeat(50));
  console.log("✅ DEBUG COMPLETE");
}

debug().catch(console.error);
