// POST /api/borrows/[id]/approve - Approve borrow request (guru only)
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

    // Only guru, petugas, and admin can approve
    if (session.user.role !== "guru" && session.user.role !== "petugas" && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Handle params (Next.js 15+ uses Promise, older versions use object)
    const resolvedParams = params?.then ? await params : params;
    const borrowId = resolvedParams?.id;

    if (!borrowId) {
      return NextResponse.json(
        { error: "Borrow ID tidak ditemukan" },
        { status: 400 }
      );
    }

    console.log("🔍 Processing approve for borrow ID:", borrowId);

    // Get borrow request
    const borrows = await query(
      `SELECT br.*, b.available_stock 
       FROM borrow_requests br
       JOIN books b ON br.book_id = b.id
       WHERE br.id = ? AND br.status = 'pending'`,
      [borrowId]
    );

    if (borrows.length === 0) {
      return NextResponse.json(
        { error: "Permintaan peminjaman tidak ditemukan atau sudah diproses" },
        { status: 404 }
      );
    }

    const borrow = borrows[0];

    // Check if book is still available
    if (borrow.available_stock <= 0) {
      return NextResponse.json(
        { error: "Buku tidak tersedia (stok habis)" },
        { status: 400 }
      );
    }

    // Approve borrow request
    console.log("🔍 Approving borrow:", { borrowId, approvedBy: session.user.id });
    await query(
      `UPDATE borrow_requests 
       SET status = 'approved', 
           approved_by = ?, 
           approved_at = NOW(),
           borrow_start = NOW(),
           borrow_end = DATE_ADD(NOW(), INTERVAL 14 DAY)
       WHERE id = ?`,
      [session.user.id, borrowId]
    );
    console.log("✅ Borrow approved successfully");

    // Decrease available stock
    await query(
      `UPDATE books 
       SET available_stock = available_stock - 1 
       WHERE id = ?`,
      [borrow.book_id]
    );

    return NextResponse.json({
      message: "Permintaan peminjaman berhasil disetujui",
      borrowId: borrowId,
    });
  } catch (error) {
    console.error("❌ Error approving borrow:", error);
    console.error("Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { 
        error: "Terjadi kesalahan server",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

