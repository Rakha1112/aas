"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function BorrowHistory() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/login");
      return;
    }

    fetchBorrows();
  }, [session, status, router]);

  const fetchBorrows = async () => {
    try {
      const response = await fetch("/api/borrows");
      if (response.ok) {
        const data = await response.json();
        setBorrows(data);
      }
    } catch (error) {
      console.error("Error fetching borrows:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickUp = async (borrowId) => {
    if (!confirm("Konfirmasi bahwa Anda sudah mengambil buku ini?")) {
      return;
    }

    try {
      const response = await fetch(`/api/borrows/${borrowId}/picked-up`, {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        alert("Buku berhasil dikonfirmasi diambil!");
        fetchBorrows();
      } else {
        alert(data.error || "Gagal mengonfirmasi pengambilan buku");
      }
    } catch (error) {
      console.error("Error confirming pick up:", error);
      alert("Terjadi kesalahan saat mengonfirmasi pengambilan buku");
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
        return "Disetujui - Silakan Ambil Buku";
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

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Memuat...</div>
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Riwayat Peminjaman
          </h1>
          <p className="text-gray-600">Lihat status peminjaman buku Anda</p>
        </div>

        {borrows.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Belum ada riwayat peminjaman
            </h3>
            <p className="text-gray-600 mb-4">
              Mulai jelajahi koleksi buku kami dan ajukan peminjaman.
            </p>
            <Link
              href="/books"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Jelajahi Buku
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Buku
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal Permintaan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Disetujui Oleh
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {borrows.map((borrow) => (
                    <tr key={borrow.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-lg flex items-center justify-center">
                            {borrow.cover_url ? (
                              <img
                                className="h-10 w-10 rounded-lg object-cover"
                                src={borrow.cover_url}
                                alt={borrow.title}
                              />
                            ) : (
                              <span className="text-gray-500">📖</span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {borrow.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {borrow.author}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(borrow.request_date).toLocaleDateString(
                          "id-ID"
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                            borrow.status
                          )}`}
                        >
                          {getStatusText(borrow.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {borrow.approved_by_name || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {borrow.status === "approved" && (
                          <button
                            onClick={() => handlePickUp(borrow.id)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                          >
                            Konfirmasi Ambil Buku
                          </button>
                        )}
                        {borrow.status === "active" && (
                          <button className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg cursor-not-allowed text-sm font-medium">
                            Sedang Dipinjam
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
