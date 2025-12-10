// app/api/categories/route.js
import { query } from "@/lib/database";

export async function GET() {
  try {
    const categories = await query(`
      SELECT c.*, COUNT(b.id) as book_count 
      FROM categories c 
      LEFT JOIN books b ON c.id = b.category_id 
      GROUP BY c.id 
      ORDER BY c.name
    `);

    return Response.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return Response.json([], { status: 500 });
  }
}
