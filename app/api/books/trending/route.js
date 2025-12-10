// app/api/books/trending/route.js
export async function GET() {
  try {
    const trendingBooks = [
      {
        id: 1,
        title: "Pemrograman JavaScript Modern",
        author: "Budi Santoso",
        cover_url: null,
        available_stock: 5,
        views: 1250,
      },
      {
        id: 2,
        title: "Sejarah Indonesia Merdeka",
        author: "Sri Mulyani",
        cover_url: null,
        available_stock: 3,
        views: 980,
      },
      {
        id: 3,
        title: "Fisika Dasar untuk Pemula",
        author: "Albert Einstein",
        cover_url: null,
        available_stock: 2,
        views: 876,
      },
      {
        id: 4,
        title: "Biografi B.J. Habibie",
        author: "Ahmad Rizki",
        cover_url: null,
        available_stock: 4,
        views: 754,
      },
    ];

    return Response.json(trendingBooks, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("❌ Error in trending books API:", error);
    return Response.json([], { status: 500 });
  }
}
