// GET /api/borrows/pending - Get pending borrow requests (for guru)
import { NextResponse } from "next/server";
import { query } from "@/lib/database";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only guru, petugas, and admin can see pending requests
    if (session.user.role !== "guru" && session.user.role !== "petugas" && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const borrows = await query(
      `
      SELECT br.*, 
             b.title, b.author, b.cover_url, b.available_stock,
             u.name as user_name, u.email as user_email, u.nip as user_nip,
             r.name as user_role
      FROM borrow_requests br
      JOIN books b ON br.book_id = b.id
      JOIN users u ON br.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      WHERE br.status = 'pending'
      ORDER BY br.request_date ASC
    `
    );

    return NextResponse.json(borrows);
  } catch (error) {
    console.error("Error fetching pending borrows:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

