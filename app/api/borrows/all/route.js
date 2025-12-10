// GET /api/borrows/all - Get all borrows (for admin monitoring)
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

    // Only admin can see all borrows
    if (session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let queryStr = `
      SELECT br.*, 
             b.title, b.author, b.cover_url,
             u.name as user_name, u.email as user_email, u.nip as user_nip,
             u2.name as approved_by_name,
             r.name as user_role
      FROM borrow_requests br
      JOIN books b ON br.book_id = b.id
      JOIN users u ON br.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN users u2 ON br.approved_by = u2.id
    `;

    const params = [];
    if (status) {
      queryStr += ` WHERE br.status = ?`;
      params.push(status);
    }

    queryStr += ` ORDER BY br.request_date DESC LIMIT 100`;

    const borrows = await query(queryStr, params);

    return NextResponse.json(borrows);
  } catch (error) {
    console.error("Error fetching all borrows:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

