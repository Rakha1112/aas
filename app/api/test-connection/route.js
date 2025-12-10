import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

export async function GET() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "digital_library",
    });

    // Test tables
    const [tables] = await connection.execute("SHOW TABLES");
    const tableNames = tables.map((t) => Object.values(t)[0]);

    // Test users
    const [users] = await connection.execute(`
      SELECT u.id, u.name, u.email, u.nip, r.name as role
      FROM users u
      JOIN roles r ON u.role_id = r.id
    `);

    await connection.end();

    return NextResponse.json({
      success: true,
      database: process.env.DB_NAME,
      tables: tableNames,
      users: users,
      totalUsers: users.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        suggestion: "Jalankan SQL script untuk membuat database",
      },
      { status: 500 }
    );
  }
}
