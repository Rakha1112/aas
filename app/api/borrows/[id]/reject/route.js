// POST /api/borrows/[id]/reject - Reject borrow request (guru only)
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

    // Only guru, petugas, and admin can reject
    if (session.user.role !== "guru" && session.user.role !== "petugas" && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Handle params (Next.js 15+ uses Promise, older versions use object)
    const borrowId = params?.then ? (await params).id : params.id;
    const { reason } = await request.json().catch(() => ({}));

    // Get borrow request
    const borrows = await query(
      `SELECT * FROM borrow_requests 
       WHERE id = ? AND status = 'pending'`,
      [borrowId]
    );

    if (borrows.length === 0) {
      return NextResponse.json(
        { error: "Permintaan peminjaman tidak ditemukan atau sudah diproses" },
        { status: 404 }
      );
    }

    // Reject borrow request
    await query(
      `UPDATE borrow_requests 
       SET status = 'rejected', 
           approved_by = ?,
           notes = ?
       WHERE id = ?`,
      [session.user.id, reason || "Ditolak oleh guru", borrowId]
    );

    return NextResponse.json({
      message: "Permintaan peminjaman ditolak",
      borrowId: borrowId,
    });
  } catch (error) {
    console.error("Error rejecting borrow:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

