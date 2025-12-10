// GET /api/books/[id] - Get single book by ID
import { NextResponse } from "next/server";
import { query } from "@/lib/database";

export async function GET(request, { params }) {
  try {
    // Handle params (Next.js 15+ uses Promise, older versions use object)
    const bookId = params?.then ? (await params).id : params.id;

    const books = await query(
      `SELECT b.*, bc.name as category_name 
       FROM books b 
       LEFT JOIN book_categories bc ON b.category_id = bc.id 
       WHERE b.id = ?`,
      [bookId]
    );

    if (books.length === 0) {
      return NextResponse.json(
        { error: "Buku tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(books[0]);
  } catch (error) {
    console.error("Error fetching book:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
