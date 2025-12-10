import { NextResponse } from "next/server";
import { query } from "@/lib/database";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

// POST /api/borrows - Create borrow request
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookId } = await request.json();

    if (!bookId) {
      return NextResponse.json(
        { error: "Book ID diperlukan" },
        { status: 400 }
      );
    }

    // Check if book exists and is available
    const books = await query(
      "SELECT * FROM books WHERE id = ? AND available_stock > 0",
      [bookId]
    );

    if (books.length === 0) {
      return NextResponse.json(
        { error: "Buku tidak tersedia atau stok habis" },
        { status: 400 }
      );
    }

    const book = books[0];

    // Check if user already has pending or active borrow for this book
    const existingBorrows = await query(
      `
      SELECT id FROM borrow_requests 
      WHERE user_id = ? AND book_id = ? AND status IN ('pending', 'approved', 'active')
    `,
      [session.user.id, bookId]
    );

    if (existingBorrows.length > 0) {
      return NextResponse.json(
        { error: "Anda sudah memiliki permintaan peminjaman untuk buku ini" },
        { status: 400 }
      );
    }

    // Create borrow request
    const result = await query(
      `
      INSERT INTO borrow_requests (user_id, book_id, status) 
      VALUES (?, ?, 'pending')
    `,
      [session.user.id, bookId]
    );

    return NextResponse.json(
      {
        message: "Permintaan peminjaman berhasil diajukan",
        borrowId: result.insertId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating borrow request:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

// GET /api/borrows - Get user's borrow history
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const borrows = await query(
      `
      SELECT br.*, b.title, b.author, b.cover_url,
             u.name as user_name, u2.name as approved_by_name
      FROM borrow_requests br
      JOIN books b ON br.book_id = b.id
      JOIN users u ON br.user_id = u.id
      LEFT JOIN users u2 ON br.approved_by = u2.id
      WHERE br.user_id = ?
      ORDER BY br.request_date DESC
    `,
      [session.user.id]
    );

    return NextResponse.json(borrows);
  } catch (error) {
    console.error("Error fetching borrows:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
