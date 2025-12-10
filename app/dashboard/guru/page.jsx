"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function GuruDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [myBorrows, setMyBorrows] = useState([]);
  const [pendingBorrows, setPendingBorrows] = useState([]);
  const [myStudents, setMyStudents] = useState([]);
  const [recommendedBooks, setRecommendedBooks] = useState([]);

  // Mock data untuk development
  const mockMyBorrows = [
    {
      id: 1,
      book_title: "Metodologi Penelitian Pendidikan",
      borrow_date: "2024-01-10",
      due_date: "2024-01-25",
      status: "Dipinjam",
    },
    {
      id: 2,
      book_title: "Psikologi Pendidikan",
      borrow_date: "2024-01-05",
      due_date: "2024-01-20",
      status: "Dikembalikan",
    },
    {
      id: 3,
      book_title: "Teknologi dalam Pendidikan",
      borrow_date: "2024-01-12",
      due_date: "2024-01-27",
      status: "Dipinjam",
    },
  ];

  const mockMyStudents = [
    {
      id: 1,
      name: "Ahmad Rizki",
      class: "XII IPA 1",
      total_borrows: 5,
      status: "Aktif",
    },
    {
      id: 2,
      name: "Sari Dewi",
      class: "XII IPA 1",
      total_borrows: 3,
      status: "Aktif",
    },
    {
      id: 3,
      name: "Budi Santoso",
      class: "XII IPA 2",
      total_borrows: 7,
      status: "Aktif",
    },
    {
      id: 4,
      name: "Citra Lestari",
      class: "XII IPA 2",
      total_borrows: 2,
      status: "Aktif",
    },
  ];

  const mockRecommendedBooks = [
    {
      id: 1,
      title: "Pembelajaran Abad 21",
      author: "Dr. Ahmad Yani",
      category: "Pendidikan",
      rating: 4.8,
    },
    {
      id: 2,
      title: "Teknologi untuk Guru",
      author: "Prof. Bambang",
      category: "Teknologi",
      rating: 4.6,
    },
    {
      id: 3,
      title: "Manajemen Kelas",
      author: "Dra. Sri Wahyuni",
      category: "Pendidikan",
      rating: 4.7,
    },
    {
      id: 4,
      title: "Media Pembelajaran Digital",
      author: "Dr. Rina Wijaya",
      category: "Teknologi",
      rating: 4.9,
    },
  ];

  const fetchData = async () => {
    try {
      // Fetch pending borrows
      const pendingRes = await fetch("/api/borrows/pending");
      if (pendingRes.ok) {
        const pendingData = await pendingRes.json();
        setPendingBorrows(pendingData);
      }

      // Fetch my borrows
      const myBorrowsRes = await fetch("/api/borrows");
      if (myBorrowsRes.ok) {
        const myBorrowsData = await myBorrowsRes.json();
        setMyBorrows(myBorrowsData);
      }

      // Mock data for students and recommendations (can be replaced with real API later)
      setMyStudents(mockMyStudents);
      setRecommendedBooks(mockRecommendedBooks);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "loading") return;

    if (!session || (session.user.role !== "guru" && session.user.role !== "petugas")) {
      router.push("/");
      return;
    }

    // Fetch real data from API
    fetchData();
  }, [session, status, router]);

  const handleApprove = async (borrowId) => {
    try {
      const response = await fetch(`/api/borrows/${borrowId}/approve`, {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        alert("Permintaan peminjaman berhasil disetujui!");
        fetchData();
      } else {
        alert(data.error || "Gagal menyetujui peminjaman");
      }
    } catch (error) {
      console.error("Error approving borrow:", error);
      alert("Terjadi kesalahan saat menyetujui peminjaman");
    }
  };

  const handleReject = async (borrowId) => {
    const reason = prompt("Alasan penolakan (opsional):");
    if (reason === null) return; // User cancelled

    try {
      const response = await fetch(`/api/borrows/${borrowId}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Permintaan peminjaman ditolak");
        fetchData();
      } else {
        alert(data.error || "Gagal menolak peminjaman");
      }
    } catch (error) {
      console.error("Error rejecting borrow:", error);
      alert("Terjadi kesalahan saat menolak peminjaman");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Memuat dashboard guru...</p>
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-600 to-green-800 flex items-center justify-center">
                    <span className="text-white font-bold">G</span>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">
                      Dashboard Guru
                    </h1>
                    <p className="text-xs text-gray-500">Perpustakaan Digital</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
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
                  <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-green-800 rounded-full flex items-center justify-center text-white text-sm">
                    {session?.user?.name?.charAt(0) || "G"}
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
            Akses materi pembelajaran dan pantau aktivitas membaca siswa
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Buku Dipinjam</p>
                <p className="text-3xl font-bold text-gray-900">
                  {myBorrows.filter((b) => b.status === "Dipinjam").length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-2xl">📚</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/guru/borrows"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Lihat Detail →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Jumlah Siswa</p>
                <p className="text-3xl font-bold text-gray-900">
                  {myStudents.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-2xl">👥</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/guru/students"
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                Lihat Siswa →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Rekomendasi Buku</p>
                <p className="text-3xl font-bold text-gray-900">
                  {recommendedBooks.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-2xl">⭐</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/guru/recommendations"
                className="text-green-600 hover:text-green-700 text-sm font-medium"
              >
                Lihat Semua →
              </Link>
            </div>
          </div>
        </div>

        {/* Pending Borrow Requests */}
        <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Permintaan Peminjaman Menunggu Persetujuan
              {pendingBorrows.length > 0 && (
                <span className="ml-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                  {pendingBorrows.length}
                </span>
              )}
            </h3>
            <button
              onClick={() => fetchData()}
              className="text-green-600 hover:text-green-700 font-medium text-sm"
            >
              🔄 Refresh
            </button>
          </div>
          {pendingBorrows.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">Tidak ada permintaan peminjaman yang menunggu persetujuan</p>
              <p className="text-sm mt-2">Semua permintaan sudah diproses</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingBorrows.map((borrow) => (
                <div
                  key={borrow.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-lg mb-2">
                        {borrow.title}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <strong>Peminjam:</strong> {borrow.user_name} ({borrow.user_role})
                        </p>
                        <p>
                          <strong>Email:</strong> {borrow.user_email || "-"}
                        </p>
                        {borrow.user_nip && (
                          <p>
                            <strong>NIP:</strong> {borrow.user_nip}
                          </p>
                        )}
                        <p>
                          <strong>Tanggal Request:</strong>{" "}
                          {new Date(borrow.request_date).toLocaleDateString("id-ID")}
                        </p>
                        <p>
                          <strong>Stok Tersedia:</strong> {borrow.available_stock} buku
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <button
                        onClick={() => handleApprove(borrow.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                      >
                        ✓ Setujui
                      </button>
                      <button
                        onClick={() => handleReject(borrow.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm"
                      >
                        ✗ Tolak
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Menu Cepat Guru
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/profile"
              className="bg-gradient-to-r from-green-600 to-green-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">👤</div>
              <div className="font-semibold">Profil</div>
            </Link>

            <Link
              href="/borrows/history"
              className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">📝</div>
              <div className="font-semibold">Riwayat Peminjaman</div>
            </Link>

            <Link
              href="/books"
              className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">📚</div>
              <div className="font-semibold">Koleksi Buku</div>
            </Link>

            <Link
              href="/home"
              className="bg-gradient-to-r from-orange-600 to-orange-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">🏠</div>
              <div className="font-semibold">Beranda</div>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* My Borrows */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Peminjaman Saya
              </h3>
              <Link
                href="/guru/borrows"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Lihat Semua →
              </Link>
            </div>
            <div className="space-y-4">
              {myBorrows.map((borrow) => (
                <div
                  key={borrow.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-gray-900">
                        {borrow.book_title}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        Pinjam: {borrow.borrow_date} | Tenggat:{" "}
                        {borrow.due_date}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        borrow.status === "Dipinjam"
                          ? "bg-green-100 text-green-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {borrow.status}
                    </span>
                  </div>
                  <div className="mt-3 flex space-x-3">
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      Perpanjang
                    </button>
                    <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                      Kembalikan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Students */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Siswa Saya</h3>
              <Link
                href="/guru/students"
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                Lihat Semua →
              </Link>
            </div>
            <div className="space-y-4">
              {myStudents.map((student) => (
                <div
                  key={student.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">
                        {student.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        Kelas: {student.class}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">
                        {student.total_borrows}
                      </div>
                      <div className="text-xs text-gray-500">buku dipinjam</div>
                    </div>
                  </div>
                  <div className="mt-3 flex space-x-3">
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      Lihat Riwayat
                    </button>
                    <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                      Rekomendasikan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recommended Books */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Rekomendasi Buku untuk Guru
            </h3>
            <Link
              href="/guru/recommendations"
              className="text-green-600 hover:text-green-700 font-medium"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedBooks.map((book) => (
              <div
                key={book.id}
                className="group bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all duration-300 border border-gray-200 hover:border-green-300"
              >
                <div className="w-full h-40 bg-gradient-to-br from-green-100 to-green-200 rounded-lg mb-4 flex items-center justify-center">
                  <span className="text-4xl">📚</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-1">{book.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{book.category}</span>
                  <div className="flex items-center">
                    <span className="text-yellow-500 text-sm">⭐</span>
                    <span className="text-xs text-gray-600 ml-1">{book.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}