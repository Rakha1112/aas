// app/api/test-password/route.js
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET() {
  const testHash =
    "$2a$12$QXV/5lTyjlZQ6PXE2pErou/OC1l4oInbUyI6lR9K/SP.WSfsdT7qK";
  const password = "password123";

  try {
    const isValid = await bcrypt.compare(password, testHash);

    return NextResponse.json({
      test: "Bcrypt Hash Test",
      password: password,
      hashStartsWith: testHash.substring(0, 7),
      hashLength: testHash.length,
      valid: isValid,
      message: isValid ? "✅ Password hash VALID" : "❌ Password hash INVALID",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message,
        suggestion: "Pastikan bcryptjs terinstall: npm install bcryptjs",
      },
      { status: 500 }
    );
  }
}
