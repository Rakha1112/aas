// POST /api/borrows/[id]/picked-up - Confirm book picked up (siswa/user)
import { NextResponse } from "next/server";
import { query } from "@/lib/database";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";

export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Handle params (Next.js 15+ uses Promise, older versions use object)
    const borrowId = params?.then ? (await params).id : params.id;

    // Get borrow request
    const borrows = await query(
      `SELECT * FROM borrow_requests 
       WHERE id = ? AND user_id = ? AND status = 'approved'`,
      [borrowId, session.user.id]
    );

    if (borrows.length === 0) {
      return NextResponse.json(
        { error: "Permintaan peminjaman tidak ditemukan atau belum disetujui" },
        { status: 404 }
      );
    }

    // Update status to active (book picked up)
    await query(
      `UPDATE borrow_requests 
       SET status = 'active', 
           picked_up_at = NOW()
       WHERE id = ?`,
      [borrowId]
    );

    return NextResponse.json({
      message: "Buku berhasil dikonfirmasi diambil",
      borrowId: borrowId,
    });
  } catch (error) {
    console.error("Error confirming pick up:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

