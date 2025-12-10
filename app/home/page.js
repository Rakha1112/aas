// app/home/page.js - Home page for umum (registered) users
"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBook, setSelectedBook] = useState(null);
  const [showBookModal, setShowBookModal] = useState(false);

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/login");
      return;
    }

    // Redirect non-umum users to their dashboards
    if (session.user?.role !== "umum") {
      if (session.user?.role === "admin") {
        router.push("/dashboard/admin");
      } else if (session.user?.role === "guru") {
        router.push("/dashboard/guru");
      } else if (session.user?.role === "siswa") {
        router.push("/dashboard/siswa");
      }
      return;
    }

    fetchBooks();
    fetchBorrows();
    setLoading(false);
  }, [session, status, router]);

  const fetchBooks = async () => {
    try {
      const response = await fetch("/api/books");
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  };

  const fetchBorrows = async () => {
    try {
      const response = await fetch("/api/borrows");
      const data = await response.json();
      setBorrows(data);
    } catch (error) {
      console.error("Error fetching borrows:", error);
    }
  };

  const handleBorrowClick = async (book) => {
    if (!session) {
      router.push("/auth/login");
      return;
    }

    // Show book detail modal
    setSelectedBook(book);
    setShowBookModal(true);
  };

  const handleBorrow = async (bookId) => {
    if (!session) {
      router.push("/auth/login");
      return;
    }

    try {
      const response = await fetch("/api/borrows", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookId }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Permintaan peminjaman berhasil dikirim! Menunggu persetujuan.");
        setShowBookModal(false);
        setSelectedBook(null);
        fetchBorrows();
        fetchBooks();
      } else {
        alert(data.error || "Gagal mengajukan peminjaman");
      }
    } catch (error) {
      console.error("Error borrowing book:", error);
      alert("Terjadi kesalahan saat mengajukan peminjaman");
    }
  };

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || book.category_name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["all", ...new Set(books.map((b) => b.category_name).filter(Boolean))];

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90">
      {/* Navigation */}
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-gray-600 to-gray-700 flex items-center justify-center">
                  <span className="text-white font-bold">📚</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Digital Library</h1>
                  <p className="text-xs text-gray-500">Perpustakaan Digital</p>
                </div>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/borrows/history"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100"
              >
                Riwayat Peminjaman
              </Link>
              <Link
                href="/profile"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100"
              >
                Profil
              </Link>
              <div className="relative group">
                <button className="flex items-center space-x-3 text-gray-700 hover:text-gray-900">
                  <div className="w-8 h-8 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center text-white text-sm">
                    {session?.user?.name?.charAt(0) || "U"}
                  </div>
                  <div className="text-left">
                    <div className="font-medium">{session?.user?.name}</div>
                    <div className="text-xs text-gray-500">Pengguna</div>
                  </div>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Selamat Datang, {session?.user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Jelajahi koleksi buku digital kami dan pinjam buku yang Anda inginkan
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Buku
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan judul atau penulis..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategori
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all" ? "Semua Kategori" : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active Borrows */}
        {borrows.filter((b) => b.status === "pending" || b.status === "approved" || b.status === "active").length > 0 && (
          <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Peminjaman Aktif</h2>
            <div className="space-y-3">
              {borrows
                .filter((b) => b.status === "pending" || b.status === "approved" || b.status === "active")
                .map((borrow) => (
                  <div
                    key={borrow.id}
                    className="p-4 bg-gray-50 rounded-lg flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{borrow.title}</div>
                      <div className="text-sm text-gray-500">
                        Status: {borrow.status === "pending" ? "Menunggu Persetujuan" : borrow.status === "approved" ? "Disetujui" : "Dipinjam"}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        borrow.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : borrow.status === "approved"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {borrow.status === "pending"
                        ? "Menunggu"
                        : borrow.status === "approved"
                        ? "Disetujui"
                        : "Aktif"}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Books Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Koleksi Buku</h2>
          {filteredBooks.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg border border-gray-200">
              <p className="text-gray-600">Tidak ada buku ditemukan</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredBooks.map((book) => (
                <div
                  key={book.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow"
                >
                  <Link href={`/books/${book.id}`}>
                    <div className="aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative">
                      {book.cover_url ? (
                        <Image
                          src={book.cover_url}
                          alt={book.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <span className="text-6xl">📚</span>
                      )}
                    </div>
                  </Link>
                  <div className="p-4">
                    <Link href={`/books/${book.id}`}>
                      <h3 className="font-bold text-gray-900 mb-1 hover:text-gray-700 line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                    </Link>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                        {book.category_name}
                      </span>
                      <div className="flex items-center">
                        <span className="text-yellow-500 mr-1">★</span>
                        <span className="text-gray-700 text-sm">{book.rating || "0.0"}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Tersedia: {book.available_stock || 0}
                      </span>
                      <button
                        onClick={() => handleBorrowClick(book)}
                        disabled={!book.available_stock || book.available_stock === 0}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          book.available_stock && book.available_stock > 0
                            ? "bg-gray-800 text-white hover:bg-gray-900"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        {book.available_stock && book.available_stock > 0 ? "Pinjam" : "Tidak Tersedia"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Book Detail Modal */}
      {showBookModal && selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Detail Buku</h2>
                <button
                  onClick={() => {
                    setShowBookModal(false);
                    setSelectedBook(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Book Content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Book Cover */}
                <div className="flex justify-center">
                  <div className="w-full aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden">
                    {selectedBook.cover_url ? (
                      <Image
                        src={selectedBook.cover_url}
                        alt={selectedBook.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-6xl">📚</span>
                    )}
                  </div>
                </div>

                {/* Book Info */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedBook.title}
                    </h3>
                    <p className="text-lg text-gray-600">Oleh: {selectedBook.author}</p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Kategori:</span>
                      <p className="text-gray-900">{selectedBook.category_name || "Tidak berkategori"}</p>
                    </div>
                    {selectedBook.isbn && (
                      <div>
                        <span className="text-sm font-medium text-gray-700">ISBN:</span>
                        <p className="text-gray-900">{selectedBook.isbn}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm font-medium text-gray-700">Stok Tersedia:</span>
                      <p className={`font-semibold ${selectedBook.available_stock > 0 ? "text-green-600" : "text-red-600"}`}>
                        {selectedBook.available_stock || 0} buku
                      </p>
                    </div>
                    {selectedBook.rating && (
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-700 mr-2">Rating:</span>
                        <span className="text-yellow-500 mr-1">★</span>
                        <span className="text-gray-900">{selectedBook.rating}</span>
                      </div>
                    )}
                    {selectedBook.description && (
                      <div>
                        <span className="text-sm font-medium text-gray-700">Deskripsi:</span>
                        <p className="text-gray-600 mt-1">{selectedBook.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-4 pt-4">
                    <button
                      onClick={() => handleBorrow(selectedBook.id)}
                      disabled={!selectedBook.available_stock || selectedBook.available_stock === 0}
                      className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors ${
                        selectedBook.available_stock > 0
                          ? "bg-gray-800 text-white hover:bg-gray-900"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      {selectedBook.available_stock > 0 ? "Ajukan Peminjaman" : "Tidak Tersedia"}
                    </button>
                    <Link
                      href={`/books/${selectedBook.id}`}
                      className="flex-1 py-3 px-6 rounded-lg font-semibold text-center border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Lihat Detail Lengkap
                    </Link>
                  </div>

                  {selectedBook.available_stock <= 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-yellow-800 text-sm">
                        ⚠️ Buku sedang tidak tersedia untuk dipinjam. Silakan coba lagi nanti.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
