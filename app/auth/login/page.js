// app/auth/login/page.js - FIXED VERSION
"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    nip: "",
    password: "",
    loginType: "email",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setLoading(true);
    setError("");

    try {
      // Validasi
      if (formData.loginType === "email" && !formData.email.trim()) {
        setError("Email harus diisi");
        setLoading(false);
        return;
      }

      if (formData.loginType === "nip" && !formData.nip.trim()) {
        setError("NIP harus diisi");
        setLoading(false);
        return;
      }

      if (!formData.password) {
        setError("Password harus diisi");
        setLoading(false);
        return;
      }

      // Prepare credentials
      const credentials = {
        password: formData.password,
      };

      if (formData.loginType === "email") {
        credentials.email = formData.email.trim();
      } else {
        credentials.nip = formData.nip.trim(); // Use nip for database lookup
      }

      // Panggil NextAuth signIn
      const result = await signIn("credentials", {
        ...credentials,
        redirect: false,
      });

      // Handle result tanpa console.error
      if (result?.error) {
        // Gunakan console.log untuk debug (tidak error)
        console.log("SignIn returned error:", result.error);
        setError("Email/NIP atau password salah. Coba lagi.");
      } else if (result?.ok) {
        console.log("✅ SignIn successful!");
        // Redirect berdasarkan role setelah session ter-update
        // Tunggu sebentar untuk session ter-update
        setTimeout(async () => {
          // Fetch session untuk mendapatkan role
          const sessionRes = await fetch("/api/auth/session");
          const sessionData = await sessionRes.json();

          if (sessionData?.user?.role === "admin") {
            router.push("/dashboard/admin");
          } else if (
            sessionData?.user?.role === "guru" ||
            sessionData?.user?.role === "petugas"
          ) {
            // Guru dan petugas ke dashboard guru
            router.push("/dashboard/guru");
          } else if (sessionData?.user?.role === "siswa") {
            router.push("/dashboard/siswa");
          } else {
            // umum atau role lainnya -> /home (hanya untuk yang register)
            router.push("/home");
          }
          router.refresh();
        }, 200);
      } else {
        console.log("Unexpected result:", result);
        setError("Terjadi kesalahan. Coba lagi.");
      }
    } catch (error) {
      console.log("Login error:", error);
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50/95 to-gray-100/90 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-gray-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-10 w-96 h-96 bg-gray-300/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <Link href="/" className="inline-flex items-center space-x-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-gray-600 to-gray-700 rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-xl">📚</span>
              </div>
              <div className="text-left">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-700 to-gray-800 bg-clip-text text-transparent">
                  Digital Library
                </h1>
                <p className="text-sm text-gray-500">
                  Knowledge at your fingertips
                </p>
              </div>
            </Link>

            <h2 className="text-3xl font-bold text-gray-800">Masuk ke Akun</h2>
            <p className="mt-2 text-gray-600">Selamat datang kembali!</p>
          </div>

          {/* Login Form */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-gray-200/50">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700 text-sm text-center">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Login Type Selection */}
              <div className="flex space-x-4">
                <button
                  type="button"
                  className={`flex-1 py-3 px-4 rounded-xl border transition-all duration-300 text-sm ${
                    formData.loginType === "email"
                      ? "bg-gray-800 text-white border-gray-800"
                      : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                  }`}
                  onClick={() =>
                    setFormData({ ...formData, loginType: "email", nip: "" })
                  }
                >
                  Email
                </button>
                <button
                  type="button"
                  className={`flex-1 py-3 px-4 rounded-xl border transition-all duration-300 text-sm ${
                    formData.loginType === "nip"
                      ? "bg-gray-800 text-white border-gray-800"
                      : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                  }`}
                  onClick={() =>
                    setFormData({ ...formData, loginType: "nip", email: "" })
                  }
                >
                  NIP
                </button>
              </div>

              {/* Email/NIP Field */}
              {formData.loginType === "email" ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-gray-500 bg-white"
                    placeholder="contoh: admin@digitallibrary.local"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NIP
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nip}
                    onChange={(e) =>
                      setFormData({ ...formData, nip: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-gray-500 bg-white"
                    placeholder="contoh: ADM001"
                  />
                </div>
              )}

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-gray-500 bg-white"
                  placeholder="password123"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Memproses...</span>
                  </div>
                ) : (
                  "Masuk"
                )}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm font-medium text-blue-700 mb-2 text-center">
                💡 Demo Credentials (Password: password123)
              </p>
              <div className="text-xs text-blue-600 space-y-1">
                <p>
                  <strong>Admin:</strong> admin@digitallibrary.local atau ADM001
                </p>
                <p>
                  <strong>Petugas:</strong> petugas@digitallibrary.local atau
                  PET001
                </p>
                <p>
                  <strong>Siswa:</strong> budi@siswa.school atau 20220001
                </p>
              </div>
            </div>

            {/* Register Link */}
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Belum punya akun?{" "}
                <Link
                  href="/auth/register"
                  className="text-gray-700 hover:text-gray-900 font-semibold"
                >
                  Daftar di sini
                </Link>
              </p>
            </div>
          </div>

          {/* Back to Home */}
          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center text-gray-600 hover:text-gray-800"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
