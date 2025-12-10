"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalBorrows: 0,
    activeUsers: 0,
    pendingReturns: 0,
  });
  const [recentBorrows, setRecentBorrows] = useState([]);
  const [allBorrows, setAllBorrows] = useState([]);
  const [popularBooks, setPopularBooks] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  // Mock data untuk development
  const mockStats = {
    totalBooks: 1250,
    totalBorrows: 342,
    activeUsers: 156,
    pendingReturns: 28,
  };

  const mockRecentBorrows = [
    {
      id: 1,
      user_name: "Ahmad Rizki",
      book_title: "Pemrograman JavaScript Modern",
      borrow_date: "2024-01-15",
      due_date: "2024-01-30",
      status: "Dipinjam",
    },
    {
      id: 2,
      user_name: "Sari Dewi",
      book_title: "Sejarah Indonesia",
      borrow_date: "2024-01-14",
      due_date: "2024-01-29",
      status: "Dipinjam",
    },
    {
      id: 3,
      user_name: "Budi Santoso",
      book_title: "Fisika Dasar",
      borrow_date: "2024-01-10",
      due_date: "2024-01-25",
      status: "Dikembalikan",
    },
    {
      id: 4,
      user_name: "Citra Lestari",
      book_title: "Kimia Organik",
      borrow_date: "2024-01-12",
      due_date: "2024-01-27",
      status: "Terlambat",
    },
  ];

  const mockPopularBooks = [
    { id: 1, title: "Pemrograman JavaScript Modern", borrow_count: 45 },
    { id: 2, title: "Sejarah Indonesia Merdeka", borrow_count: 38 },
    { id: 3, title: "Fisika Dasar untuk Pemula", borrow_count: 32 },
    { id: 4, title: "Biografi B.J. Habibie", borrow_count: 29 },
    { id: 5, title: "Web Development 2024", borrow_count: 27 },
  ];

  const mockCategoryData = [
    { name: "Teknologi", value: 12, color: "#8884d8" },
    { name: "Sains", value: 8, color: "#83a6ed" },
    { name: "Sejarah", value: 15, color: "#8dd1e1" },
    { name: "Fiksi", value: 20, color: "#82ca9d" },
    { name: "Pendidikan", value: 10, color: "#a4de6c" },
  ];

  const fetchData = async () => {
    try {
      // Fetch all borrows for monitoring
      const borrowsRes = await fetch("/api/borrows/all");
      if (borrowsRes.ok) {
        const borrowsData = await borrowsRes.json();
        setAllBorrows(borrowsData);
        setRecentBorrows(borrowsData.slice(0, 10)); // Show latest 10
        
        // Calculate stats from real data
        setStats({
          totalBooks: mockStats.totalBooks, // Can be fetched from /api/books later
          totalBorrows: borrowsData.length,
          activeUsers: new Set(borrowsData.map(b => b.user_id)).size,
          pendingReturns: borrowsData.filter(b => b.status === 'active' || b.status === 'overdue').length,
        });
      }

      // Mock data for charts (can be replaced with real API later)
      setPopularBooks(mockPopularBooks);
      setCategoryData(mockCategoryData);
    } catch (error) {
      console.error("Error fetching data:", error);
      // Fallback to mock data
      setStats(mockStats);
      setRecentBorrows(mockRecentBorrows);
      setPopularBooks(mockPopularBooks);
      setCategoryData(mockCategoryData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "loading") return;

    if (!session || session.user.role !== "admin") {
      router.push("/");
      return;
    }

    // Fetch real data from API
    fetchData();
  }, [session, status, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Memuat dashboard admin...</p>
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
                    <span className="text-white font-bold">A</span>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">
                      Dashboard Admin
                    </h1>
                    <p className="text-xs text-gray-500">
                      Perpustakaan Digital
                    </p>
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
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-full flex items-center justify-center text-white text-sm">
                    {session?.user?.name?.charAt(0) || "A"}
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
            Kelola sistem perpustakaan digital dengan mudah dan efisien
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Buku</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalBooks}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-2xl">📚</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/admin/books"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Kelola Buku →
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
                href="/admin/borrows"
                className="text-green-600 hover:text-green-700 text-sm font-medium"
              >
                Lihat Peminjaman →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pengguna Aktif</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.activeUsers}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-2xl">👥</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/admin/users"
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                Kelola Pengguna →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pengembalian Tertunda</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.pendingReturns}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-yellow-600 text-2xl">⏰</span>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/admin/returns"
                className="text-yellow-600 hover:text-yellow-700 text-sm font-medium"
              >
                Proses Pengembalian →
              </Link>
            </div>
          </div>
        </div>

        {/* Charts and Data Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Borrow Trend Chart */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Tren Peminjaman Bulanan
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={[
                    { month: "Jan", borrows: 65 },
                    { month: "Feb", borrows: 59 },
                    { month: "Mar", borrows: 80 },
                    { month: "Apr", borrows: 81 },
                    { month: "May", borrows: 56 },
                    { month: "Jun", borrows: 55 },
                    { month: "Jul", borrows: 40 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="borrows"
                    stroke="#8884d8"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Distribusi Kategori Buku
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/admin/books/add"
              className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">📘</div>
              <div className="font-semibold">Tambah Buku Baru</div>
            </Link>

            <Link
              href="/admin/borrows/approve"
              className="bg-gradient-to-r from-green-600 to-green-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">✅</div>
              <div className="font-semibold">Setujui Peminjaman</div>
            </Link>

            <Link
              href="/admin/users/add"
              className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">👤</div>
              <div className="font-semibold">Tambah Pengguna</div>
            </Link>

            <Link
              href="/admin/reports"
              className="bg-gradient-to-r from-orange-600 to-orange-800 text-white p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="font-semibold">Generate Laporan</div>
            </Link>
          </div>
        </div>

        {/* All Borrows Monitoring */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Monitoring Semua Peminjaman
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => fetchData()}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Refresh
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nama Peminjam
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Judul Buku
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal Request
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tenggat
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Disetujui Oleh
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentBorrows.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                      Belum ada data peminjaman
                    </td>
                  </tr>
                ) : (
                  recentBorrows.map((borrow) => {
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
                          return "Menunggu";
                        case "approved":
                          return "Disetujui";
                        case "active":
                          return "Aktif";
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

                    return (
                      <tr key={borrow.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">
                            {borrow.user_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {borrow.user_role}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-900 font-medium">{borrow.title}</div>
                          <div className="text-sm text-gray-500">{borrow.author}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(borrow.request_date).toLocaleDateString("id-ID")}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(borrow.request_date).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {borrow.borrow_end
                              ? new Date(borrow.borrow_end).toLocaleDateString("id-ID")
                              : "-"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              borrow.status
                            )}`}
                          >
                            {getStatusText(borrow.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {borrow.approved_by_name || "-"}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Popular Books */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Buku Paling Populer
            </h3>
            <Link
              href="/admin/books"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="space-y-4">
            {popularBooks.map((book, index) => (
              <div
                key={book.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold">{index + 1}</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {book.title}
                    </div>
                    <div className="text-sm text-gray-500">
                      {book.borrow_count} kali dipinjam
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-yellow-500">⭐</span>
                  <span className="font-medium">4.8</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
