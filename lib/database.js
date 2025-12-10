// lib/database.js
import mysql from "mysql2/promise";

// Pool configuration
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "digital_library",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Query helper function
export async function query(sql, params) {
  try {
    console.log(`📊 Executing query: ${sql}`);
    console.log(`📊 With params:`, params);

    const [rows] = await pool.execute(sql, params);
    console.log(`✅ Query executed successfully, rows: ${rows.length}`);

    return rows;
  } catch (error) {
    console.error("❌ Database query error:", error);
    throw error;
  }
}

export async function getConnection() {
  return await pool.getConnection();
}

export default { query, getConnection };
