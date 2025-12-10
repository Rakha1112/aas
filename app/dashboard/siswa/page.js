"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function SiswaDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [myBorrows, setMyBorrows] = useState([]);
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({
    activeBorrows: 0,
    totalBorrows: 0,
    overdueBorrows: 0,
  });

  useEffect(() => {
    if (status === "loading") return;

    if (!session || session.user.role !== "siswa") {
      router.push("/");
      return;
    }

    fetchData();
  }, [session, status, router]);

  const fetchData = async () => {
    try {
      // Fetch borrows
      const borrowsRes = await fetch("/api/borrows");
      if (borrowsRes.ok) {
        const borrowsData = await borrowsRes.json();
        setMyBorrows(borrowsData);
        setStats({
          activeBorrows: borrowsData.filter(
            (b) => b.status === "active" || b.status === "approved"
          ).length,
          totalBorrows: borrowsData.length,
          overdueBorrows: borrowsData.filter((b) => b.status === "overdue")
            .length,
        });
      }

      // Fetch books
      const booksRes = await fetch("/api/books");
      if (booksRes.ok) {
        const booksData = await booksRes.json();
        setBooks(booksData.slice(0, 6)); // Show 6 recommended books
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (bookId) => {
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
        fetchData();
      } else {
        alert(data.error || "Gagal mengajukan peminjaman");
      }
    } catch (error) {
      console.error("Error borrowing book:", error);
      alert("Terjadi kesalahan saat mengajukan peminjaman");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-blue-100 text-blue-800";
      case "active":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Menunggu Persetujuan";
      case "approved":
        return "Disetujui - Silakan Ambil";
      case "active":
        return "Sedang Dipinjam";
      case "completed":
        return "Selesai";
      case "overdue":
        return "Terlambat";
      case "rejected":
        return "Ditolak";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Memuat dashboard siswa...</p>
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
              <div className="flex-shrink-0">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 flex items-center justify-center">
                    <span className="text-white font-bold">S</span>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">
                      Dashboard Siswa
                    </h1>
                    <p className="text-xs text-gray-500">
                      Perpustakaan Digital
                    </p>
                  </div>
                </div>
              </div>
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
              <button
                onClick={() => {
                  signOut({ callbackUrl: "/" });
                }}
                className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-md text-sm font-medium border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Logout
              </button>
              <div className="relative group">
                <button className="flex items-center space-x-3 text-gray-700 hover:text-gray-900">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-purple-800 rounded-full flex items-center justify-center text-white text-sm">
                    {session?.user?.name?.charAt(0) || "S"}
                  </div>
                  <span className="font-medium">{session?.user?.name}</span>
                </button>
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
            Dashboard siswa - Jelajahi koleksi buku dan kelola peminjaman Anda
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Peminjaman Aktif</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.activeBorrows}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-2xl">📚</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/borrows/history"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Lihat Detail →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Peminjaman</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalBorrows}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-2xl">📖</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/borrows/history"
                className="text-green-600 hover:text-green-700 text-sm font-medium"
              >
                Lihat Riwayat →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Terlambat</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.overdueBorrows}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-red-600 text-2xl">⏰</span>
              </div>
            </div>
            <div className="mt-4">
              {stats.overdueBorrows > 0 && (
                <p className="text-red-600 text-sm font-medium">
                  Segera kembalikan buku!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Active Borrows */}
        {myBorrows.filter(
          (b) => b.status === "pending" || b.status === "approved" || b.status === "active"
        ).length > 0 && (
          <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Peminjaman Aktif
              </h3>
              <Link
                href="/borrows/history"
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                Lihat Semua →
              </Link>
            </div>
            <div className="space-y-4">
              {myBorrows
                .filter(
                  (b) =>
                    b.status === "pending" ||
                    b.status === "approved" ||
                    b.status === "active"
                )
                .slice(0, 5)
                .map((borrow) => (
                  <div
                    key={borrow.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {borrow.title}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {borrow.author}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          Tanggal Pinjam:{" "}
                          {new Date(borrow.request_date).toLocaleDateString(
                            "id-ID"
                          )}
                        </div>
                        {borrow.due_date && (
                          <div className="text-sm text-gray-500">
                            Tenggat:{" "}
                            {new Date(borrow.due_date).toLocaleDateString(
                              "id-ID"
                            )}
                          </div>
                        )}
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          borrow.status
                        )}`}
                      >
                        {getStatusText(borrow.status)}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Recommended Books */}
        <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Rekomendasi Buku
            </h3>
            <Link
              href="/books"
              className="text-purple-600 hover:text-purple-700 font-medium"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {books.map((book) => (
              <div
                key={book.id}
                className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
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
                      <span className="text-4xl">📚</span>
                    )}
                  </div>
                </Link>
                <div className="p-3">
                  <Link href={`/books/${book.id}`}>
                    <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                      {book.title}
                    </h4>
                    <p className="text-xs text-gray-600 mb-2 line-clamp-1">
                      {book.author}
                    </p>
                  </Link>
                  <button
                    onClick={() => handleBorrow(book.id)}
                    disabled={!book.available_stock || book.available_stock === 0}
                    className={`w-full py-2 rounded-lg text-xs font-medium transition-colors ${
                      book.available_stock && book.available_stock > 0
                        ? "bg-purple-600 text-white hover:bg-purple-700"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {book.available_stock && book.available_stock > 0
                      ? "Pinjam"
                      : "Tidak Tersedia"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

