import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    // Test database connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "digital_library",
    });

    // Test query
    const [users] = await connection.execute(`
      SELECT u.id, u.name, u.email, u.nip, r.name as role, 
             u.password_hash, LENGTH(u.password_hash) as hash_length
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      ORDER BY u.id
    `);

    // Test bcrypt with known password
    const testPassword = "password123";
    const testHash =
      "$2a$12$QXV/5lTyjlZQ6PXE2pErou/OC1l4oInbUyI6lR9K/SP.WSfsdT7qK";
    const passwordValid = await bcrypt.compare(testPassword, testHash);

    // Test each user's password
    const userTests = await Promise.all(
      users.map(async (user) => {
        const valid = user.password_hash
          ? await bcrypt.compare(testPassword, user.password_hash)
          : false;
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          nip: user.nip,
          role: user.role,
          hasHash: !!user.password_hash,
          hashLength: user.hash_length,
          passwordValid: valid,
        };
      })
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      database: {
        connected: true,
        users: userTests,
      },
      bcryptTest: {
        password: testPassword,
        hash: testHash.substring(0, 30) + "...",
        valid: passwordValid,
      },
      environment: {
        DB_HOST: process.env.DB_HOST,
        DB_USER: process.env.DB_USER,
        DB_NAME: process.env.DB_NAME,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? "Set" : "Not set",
      },
    });
  } catch (error) {
    console.error("Database test error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stack: error.stack,
        environment: {
          DB_HOST: process.env.DB_HOST,
          DB_USER: process.env.DB_USER,
          DB_NAME: process.env.DB_NAME,
        },
      },
      { status: 500 }
    );
  }
}
