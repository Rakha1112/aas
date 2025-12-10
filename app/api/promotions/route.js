import { NextResponse } from "next/server";
import { query } from "@/lib/database";

export async function GET() {
  try {
    const promotions = await query(`
      SELECT * FROM promotions 
      WHERE end_date >= CURDATE() 
      ORDER BY start_date DESC
    `);

    return NextResponse.json(promotions);
  } catch (error) {
    console.error("Error fetching promotions:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
