"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [borrows, setBorrows] = useState([]);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/login");
      return;
    }

    fetchUserData();
    fetchBorrows();
  }, [session, status, router]);

  const fetchUserData = async () => {
    try {
      // In a real app, fetch from API
      // For now, use session data
      setUserData({
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        nip: session.user.nip,
        profile_photo: session.user.profile_photo,
      });
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBorrows = async () => {
    try {
      const response = await fetch("/api/borrows");
      if (response.ok) {
        const data = await response.json();
        setBorrows(data);
      }
    } catch (error) {
      console.error("Error fetching borrows:", error);
    }
  };

  const getRoleDisplay = (role) => {
    switch (role) {
      case "admin":
        return "Administrator";
      case "guru":
        return "Guru";
      case "siswa":
        return "Siswa";
      case "umum":
        return "Pengguna Umum";
      case "petugas":
        return "Petugas";
      default:
        return role;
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
        return "Disetujui";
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

  const getDashboardLink = () => {
    if (!session?.user?.role) return "/home";
    switch (session.user.role) {
      case "admin":
        return "/dashboard/admin";
      case "guru":
        return "/dashboard/guru";
      case "siswa":
        return "/dashboard/siswa";
      default:
        return "/home";
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Memuat profil...</p>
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
              <Link href={getDashboardLink()} className="flex items-center space-x-3">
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
                href={getDashboardLink()}
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100"
              >
                Dashboard
              </Link>
              <Link
                href="/borrows/history"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100"
              >
                Riwayat Peminjaman
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-red-600 hover:text-red-700 px-3 py-2 rounded-md text-sm font-medium hover:bg-red-50"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="text-center">
                <div className="relative w-32 h-32 mx-auto mb-4">
                  {userData?.profile_photo ? (
                    <Image
                      src={userData.profile_photo}
                      alt={userData.name}
                      fill
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-32 h-32 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                      {userData?.name?.charAt(0) || "U"}
                    </div>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {userData?.name}
                </h2>
                <p className="text-gray-600 mb-1">{userData?.email}</p>
                {userData?.nip && (
                  <p className="text-sm text-gray-500 mb-4">NIP: {userData.nip}</p>
                )}
                <span className="inline-block px-4 py-2 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                  {getRoleDisplay(userData?.role)}
                </span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Statistik</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Peminjaman</span>
                  <span className="font-bold text-gray-900">{borrows.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Aktif</span>
                  <span className="font-bold text-green-600">
                    {borrows.filter((b) => b.status === "active" || b.status === "approved").length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Selesai</span>
                  <span className="font-bold text-gray-600">
                    {borrows.filter((b) => b.status === "completed").length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`px-6 py-4 text-sm font-medium border-b-2 ${
                      activeTab === "profile"
                        ? "border-gray-900 text-gray-900"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Profil
                  </button>
                  <button
                    onClick={() => setActiveTab("history")}
                    className={`px-6 py-4 text-sm font-medium border-b-2 ${
                      activeTab === "history"
                        ? "border-gray-900 text-gray-900"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Riwayat Peminjaman
                  </button>
                </nav>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  Informasi Profil
                </h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={userData?.name || ""}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={userData?.email || ""}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                    />
                  </div>
                  {userData?.nip && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        NIP
                      </label>
                      <input
                        type="text"
                        value={userData.nip || ""}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role
                    </label>
                    <input
                      type="text"
                      value={getRoleDisplay(userData?.role) || ""}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "history" && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  Riwayat Peminjaman
                </h3>
                {borrows.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📚</div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      Belum ada riwayat peminjaman
                    </h4>
                    <p className="text-gray-600 mb-4">
                      Mulai jelajahi koleksi buku kami dan ajukan peminjaman.
                    </p>
                    <Link
                      href="/books"
                      className="inline-block bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-900 transition-colors"
                    >
                      Jelajahi Buku
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {borrows.map((borrow) => (
                      <div
                        key={borrow.id}
                        className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-1">
                              {borrow.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {borrow.author}
                            </p>
                            <div className="text-sm text-gray-500">
                              <p>
                                Tanggal Pinjam:{" "}
                                {new Date(borrow.request_date).toLocaleDateString(
                                  "id-ID"
                                )}
                              </p>
                              {borrow.due_date && (
                                <p>
                                  Tenggat:{" "}
                                  {new Date(borrow.due_date).toLocaleDateString(
                                    "id-ID"
                                  )}
                                </p>
                              )}
                              {borrow.return_date && (
                                <p>
                                  Dikembalikan:{" "}
                                  {new Date(borrow.return_date).toLocaleDateString(
                                    "id-ID"
                                  )}
                                </p>
                              )}
                            </div>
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
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

