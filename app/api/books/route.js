// app/api/books/route.js
import { query } from "@/lib/database";

export async function GET() {
  try {
    console.log("📚 API Books called");

    // Fetch from database
    const books = await query(
      `SELECT b.*, bc.name as category_name 
       FROM books b 
       LEFT JOIN book_categories bc ON b.category_id = bc.id 
       WHERE b.available_stock >= 0
       ORDER BY b.created_at DESC`
    );

    console.log(`✅ Returning ${books.length} books from database`);

    return Response.json(books, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("❌ Error in books API:", error);
    // Fallback to empty array if database error
    return Response.json([], { status: 200 });
  }
}
