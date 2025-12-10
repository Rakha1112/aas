"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function BookDetail() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [borrowLoading, setBorrowLoading] = useState(false);

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/login");
      return;
    }

    fetchBook();
  }, [session, status, router, params.id]);

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setBook(data);
      } else {
        console.error("Book not found");
        router.push("/books");
      }
    } catch (error) {
      console.error("Error fetching book:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async () => {
    if (!session) {
      router.push("/auth/login");
      return;
    }

    if (book.available_stock <= 0) {
      alert("Buku sedang tidak tersedia");
      return;
    }

    setBorrowLoading(true);
    try {
      const response = await fetch("/api/borrows", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookId: book.id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(
          "Permintaan peminjaman berhasil dikirim! Menunggu persetujuan guru."
        );
        router.push("/borrows/history");
      } else {
        alert(data.error || "Gagal mengajukan peminjaman");
      }
    } catch (error) {
      console.error("Error borrowing book:", error);
      alert("Terjadi kesalahan saat mengajukan peminjaman");
    } finally {
      setBorrowLoading(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Memuat...</div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Buku tidak ditemukan</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/home" className="text-xl font-bold text-gray-900">
                Digital Library
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Halo, {session?.user?.name}</span>
              <Link
                href="/profile"
                className="text-gray-700 hover:text-gray-900"
              >
                Profil
              </Link>
              <Link href="/books" className="text-gray-700 hover:text-gray-900">
                Koleksi Buku
              </Link>
              <Link
                href="/api/auth/signout"
                className="text-red-600 hover:text-red-700"
              >
                Logout
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Book Detail */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Book Cover */}
            <div className="flex justify-center">
              <div className="w-80 h-96 bg-gray-200 rounded-2xl flex items-center justify-center overflow-hidden">
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-gray-500 text-6xl">📖</span>
                )}
              </div>
            </div>

            {/* Book Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {book.title}
                </h1>
                <p className="text-xl text-gray-600">Oleh: {book.author}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900">Deskripsi</h3>
                  <p className="text-gray-600 mt-1">
                    {book.description || "Tidak ada deskripsi tersedia."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Kategori</h3>
                    <p className="text-gray-600 mt-1">
                      {book.category_name || "Tidak berkategori"}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">ISBN</h3>
                    <p className="text-gray-600 mt-1">
                      {book.isbn || "Tidak tersedia"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Stok Total</h3>
                    <p className="text-gray-600 mt-1">
                      {book.total_stock} buku
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Tersedia</h3>
                    <p
                      className={`mt-1 font-semibold ${
                        book.available_stock > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {book.available_stock} buku
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 pt-4">
                <button
                  onClick={handleBorrow}
                  disabled={book.available_stock <= 0 || borrowLoading}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors ${
                    book.available_stock > 0
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  } ${borrowLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {borrowLoading ? "Memproses..." : "Ajukan Peminjaman"}
                </button>
                <Link
                  href="/books"
                  className="flex-1 py-3 px-6 rounded-lg font-semibold text-center border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Kembali
                </Link>
              </div>

              {book.available_stock <= 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800">
                    ⚠️ Buku sedang tidak tersedia untuk dipinjam. Silakan coba
                    lagi nanti.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
