// app/api/test-db/route.js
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

    const [rows] = await connection.execute("SELECT 1 as test");
    await connection.end();

    return NextResponse.json({
      success: true,
      message: "Database connected successfully",
      test: rows,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        env: {
          DB_HOST: process.env.DB_HOST,
          DB_USER: process.env.DB_USER,
          DB_NAME: process.env.DB_NAME,
        },
      },
      { status: 500 }
    );
  }
}
