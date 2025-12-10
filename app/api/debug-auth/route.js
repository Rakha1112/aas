import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET() {
  // Test bcrypt hash yang ada di database
  const testHash =
    "$2a$12$QXV/5lTyjlZQ6PXE2pErou/OC1l4oInbUyI6lR9K/SP.WSfsdT7qK";
  const password = "password123";

  try {
    const isValid = await bcrypt.compare(password, testHash);

    return NextResponse.json({
      test: "Bcrypt Hash Verification",
      password: password,
      hash: testHash.substring(0, 30) + "...",
      valid: isValid,
      hashLength: testHash.length,
      hashFormat: testHash.startsWith("$2a$")
        ? "Valid bcrypt"
        : "Invalid format",
      environment: {
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? "Set" : "Not set",
        NODE_ENV: process.env.NODE_ENV,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message,
        stack: error.stack,
      },
      { status: 500 }
    );
  }
}
