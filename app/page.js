// app/page.js - CLIENT COMPONENT
"use client";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";
import DomeGallery from "@/components/DomeGallery";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";

export default function Home() {
  const { data: session, status } = useSession();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState({});
  const [scrolled, setScrolled] = useState(false);
  const sectionRefs = useRef({});
  const [selectedGalleryImage, setSelectedGalleryImage] = useState(null);

  // DEBUG: Lihat status di console
  // console.log("🔍 Session Status:", status);
  // console.log("🔍 Session Data:", session);

  // Data sample books untuk fallback
  const sampleBooks = [
    {
      id: 1,
      title: "Pemrograman JavaScript Modern",
      author: "Budi Santoso",
      category_name: "Teknologi",
      available_stock: 5,
      rating: 4.8,
    },
    {
      id: 2,
      title: "Sejarah Indonesia",
      author: "Sri Mulyani",
      category_name: "Sejarah",
      available_stock: 3,
      rating: 4.5,
    },
    {
      id: 3,
      title: "Sains untuk Pemula",
      author: "Dr. Ahmad",
      category_name: "Sains",
      available_stock: 7,
      rating: 4.7,
    },
    {
      id: 4,
      title: "Biografi Steve Jobs",
      author: "Walter Isaacson",
      category_name: "Biografi",
      available_stock: 2,
      rating: 4.9,
    },
    {
      id: 5,
      title: "Novel Fiksi Ilmiah",
      author: "Andy Weir",
      category_name: "Fiksi",
      available_stock: 8,
      rating: 4.6,
    },
    {
      id: 6,
      title: "Machine Learning",
      author: "Dr. Sarah",
      category_name: "Teknologi",
      available_stock: 4,
      rating: 4.8,
    },
  ];

  // Data untuk dome gallery dengan gambar buku SEMUA (tanpa foto orang)
  const galleryImages = [
    {
      src: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop",
      alt: "Buku Pemrograman Modern",
    },
    {
      src: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&h=600&fit=crop",
      alt: "Buku Sejarah Kuno",
    },
    {
      src: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&h=600&fit=crop",
      alt: "Buku Teknologi",
    },
    {
      src: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&h=600&fit=crop",
      alt: "Buku Sains",
    },
    {
      src: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&h=600&fit=crop",
      alt: "Buku Arsitektur",
    },
    {
      src: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=800&h=600&fit=crop",
      alt: "Buku Bisnis",
    },
    {
      src: "https://images.unsplash.com/photo-1516939882136-1c5e5d279b5e?w=800&h=600&fit=crop",
      alt: "Buku Psikologi",
    },
    {
      src: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&h=600&fit=crop",
      alt: "Buku Fotografi",
    },
    {
      src: "https://images.unsplash.com/photo-1519677100203-8c0a8a5e5b5d?w=800&h=600&fit=crop",
      alt: "Buku Masak",
    },
    {
      src: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=600&fit=crop",
      alt: "Buku Matematika",
    },
    {
      src: "https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&h=600&fit=crop",
      alt: "Buku Sastra Klasik",
    },
    {
      src: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=800&h=600&fit=crop",
      alt: "Buku Klasik Dunia",
    },
  ];

  // Data konstan dengan icon SVG dari Flaticon - WARNA BLACK/GRAY
  const features = [
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
        >
          <path d="M5.85 3.5a.75.75 0 00-1.117-1 9.719 9.719 0 00-2.348 4.876.75.75 0 001.479.248A8.219 8.219 0 015.85 3.5zM19.267 2.5a.75.75 0 10-1.118 1 8.22 8.22 0 011.987 4.124.75.75 0 001.48-.248A9.72 9.72 0 0019.266 2.5z" />
          <path
            fillRule="evenodd"
            d="M12 2.25A6.75 6.75 0 005.25 9v.75a8.217 8.217 0 01-2.119 5.52.75.75 0 00.298 1.206c1.544.57 3.16.99 4.831 1.243a3.75 3.75 0 107.48 0 24.583 24.583 0 004.83-1.244.75.75 0 00.298-1.205 8.217 8.217 0 01-2.118-5.52V9A6.75 6.75 0 0012 2.25zM9.75 18c0-.034 0-.067.002-.1a25.05 25.05 0 004.496 0l.002.1a2.25 2.25 0 11-4.5 0z"
            clipRule="evenodd"
          />
        </svg>
      ),
      title: "Pemesanan Cepat",
      description:
        "Pilih dan pesan buku yang Anda inginkan di web dalam hitungan detik.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
        >
          <path d="M10.5 18.75a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3z" />
          <path
            fillRule="evenodd"
            d="M8.625.75A3.375 3.375 0 005.25 4.125v15.75a3.375 3.375 0 003.375 3.375h6.75a3.375 3.375 0 003.375-3.375V4.125A3.375 3.375 0 0015.375.75h-6.75zM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 017.5 19.875V4.125z"
            clipRule="evenodd"
          />
        </svg>
      ),
      title: "Multi-Device",
      description: "Akses dari smartphone, tablet, atau laptop kapan saja",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
        >
          <path
            fillRule="evenodd"
            d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z"
            clipRule="evenodd"
          />
        </svg>
      ),
      title: "Waktu Fleksibel",
      description:
        "Atur waktu pengambilan sesuai kenyamanan Anda dalam jam operasional kami.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
        >
          <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
        </svg>
      ),
      title: "Koleksi Lengkap",
      description: "Ribuan buku dari berbagai genre dan kategori",
    },
  ];

  const stats = [
    { number: "10K+", label: "Buku Digital" },
    { number: "5K+", label: "Pengguna Aktif" },
    { number: "99%", label: "Kepuasan Pengguna" },
    { number: "24/7", label: "Layanan" },
  ];

  const testimonials = [
    {
      name: "Sarah Wijaya",
      role: "Siswa SMA",
      text: "Sangat membantu untuk belajar! Buku pelajaran lengkap dan mudah diakses.",
      avatar: "👩‍🎓",
    },
    {
      name: "Budi Santoso",
      role: "Mahasiswa",
      text: "Platform yang revolusioner. Sekarang tidak perlu repot ke perpustakaan fisik.",
      avatar: "👨‍🎓",
    },
    {
      name: "Ika Putri",
      role: "Guru",
      text: "Memudahkan saya dalam merekomendasikan buku bacaan untuk siswa.",
      avatar: "👩‍🏫",
    },
  ];

  const benefits = [
    {
      icon: "📚",
      title: "Edukasi Tanpa Batas",
      description:
        "Tingkatkan pengetahuan dengan akses ke berbagai materi pembelajaran",
    },
    {
      icon: "💰",
      title: "Gratis Selamanya",
      description:
        "Tidak ada biaya berlangganan, nikmati semua fitur secara gratis",
    },
    {
      icon: "⚡",
      title: "Teknologi Modern",
      description: "Dibangun dengan teknologi terkini untuk pengalaman terbaik",
    },
    {
      icon: "👥",
      title: "Komunitas Pembaca",
      description:
        "Bergabung dengan komunitas pembaca yang aktif dan supportive",
    },
  ];

  // Data petugas - FOTO PEGAWAI
  const staffMember = {
    name: "Dr. Rina Wijaya, M.Lib.",
    position: "Kepala Perpustakaan",
    experience: "15+ tahun pengalaman",
    expertise: [
      "Manajemen Koleksi Digital",
      "Literasi Digital Masyarakat",
      "Katalogisasi Buku",
      "Layanan Referensi",
      "Preservasi Dokumen",
      "Pengembangan Koleksi",
    ],
    description:
      "Dengan pengalaman lebih dari 15 tahun di bidang perpustakaan, Dr. Rina berdedikasi untuk menghadirkan pengalaman membaca terbaik melalui teknologi digital terkini.",
  };

  // Fungsi untuk smooth scroll ke section
  const scrollToSection = useCallback((e, sectionId) => {
    e.preventDefault();
    const section = document.getElementById(sectionId);
    if (section) {
      const navbarHeight = 80;
      const sectionPosition = section.getBoundingClientRect().top;
      const offsetPosition =
        sectionPosition + window.pageYOffset - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }, []);

  // Fungsi untuk set ref untuk sections
  const setSectionRef = useCallback(
    (id) => (el) => {
      if (el) {
        sectionRefs.current[id] = el;
      }
    },
    []
  );

  // Intersection Observer untuk animasi scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({
              ...prev,
              [entry.target.id]: true,
            }));
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    // Observ semua elements yang ada di refs
    Object.values(sectionRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  // Effect untuk detect scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch books
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");
        console.log("🔄 Fetching books from API...");

        const response = await fetch("/api/books");
        console.log("📡 Response status:", response.status);

        if (!response.ok) {
          console.error("❌ HTTP error! status:", response.status);

          // Coba fallback ke API test
          try {
            const testResponse = await fetch("/api/test-db");
            const testData = await testResponse.json();
            console.log("🔧 Test DB result:", testData);
          } catch (testError) {
            console.error("❌ Test DB also failed:", testError);
          }

          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("📚 Data received:", data);

        if (Array.isArray(data) && data.length > 0) {
          console.log(`✅ Found ${data.length} books`);
          setBooks(data.slice(0, 6));
        } else {
          console.log("ℹ️ Using sample books data");
          setBooks(sampleBooks);
        }
      } catch (error) {
        console.error("❌ Error fetching books:", error);
        setError(
          `Gagal memuat data buku: ${error.message}. Menampilkan contoh buku.`
        );
        setBooks(sampleBooks);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Auto slide untuk testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  // Fungsi untuk handle image click dari DomeGallery
  const handleGalleryImageClick = (index) => {
    setSelectedGalleryImage(index);
  };

  const closeImageModal = () => {
    setSelectedGalleryImage(null);
  };

  // PERBAIKAN: Loading state yang tidak blocking
  if (status === "loading") {
    console.log("⚠️ Session loading, showing minimal UI...");
    return (
      <div className="min-h-screen bg-white">
        {/* Navigation yang langsung muncul */}
        <nav className="fixed w-full top-0 left-0 z-50 bg-white/95 backdrop-blur-xl shadow-lg py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg overflow-hidden bg-white">
                  <div className="relative w-8 h-8">
                    <Image
                      src="/logo.png"
                      alt="Logo Digital Library"
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                    Digital Library
                  </h1>
                  <p className="text-xs text-gray-500">
                    Knowledge at your fingertips
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-8">
                {["Fitur", "Gallery 3D", "Koleksi", "Petugas", "Testimoni"].map(
                  (item) => (
                    <a
                      key={item}
                      href="#"
                      className="text-gray-600 hover:text-gray-900 transition-all duration-300 font-medium text-sm hover:scale-105 group relative"
                    >
                      {item}
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
                    </a>
                  )
                )}
                <div className="flex items-center space-x-4">
                  <Link
                    href="/auth/login"
                    className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-300 text-sm px-4 py-2 rounded-lg hover:bg-gray-100"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/auth/register"
                    className="bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    Daftar Gratis
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section Skeleton */}
        <section
          className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[90vh] flex items-center pt-24"
          style={{
            backgroundImage:
              'url("https://png.pngtree.com/thumb_back/fh260/background/20240914/pngtree-smiling-woman-reading-book-in-library-image_16207831.jpg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/80 to-gray-900/70"></div>

          <div className="max-w-7xl mx-auto relative z-10 w-full">
            <div className="space-y-8">
              <div className="h-16 bg-gradient-to-r from-white to-gray-300 rounded-lg w-3/4 mb-4 animate-pulse"></div>
              <div className="h-6 bg-gray-200 rounded w-full mb-4 animate-pulse"></div>
              <div className="h-6 bg-gray-200 rounded w-2/3 animate-pulse"></div>

              <div className="flex gap-4 pt-4">
                <div className="h-14 bg-white rounded-xl w-64 animate-pulse"></div>
                <div className="h-14 border-2 border-white rounded-xl w-48 animate-pulse"></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Animated Background Elements - TERANG */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-gray-100/50 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute bottom-1/4 -right-10 w-96 h-96 bg-gray-100/30 rounded-full blur-3xl animate-float-medium"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gray-100/20 rounded-full blur-3xl animate-float-fast"></div>

        {/* Floating Particles - TERANG */}
        <div className="absolute top-1/3 left-1/4 w-2 h-2 bg-gray-200/50 rounded-full animate-float-particle-1"></div>
        <div className="absolute top-2/3 right-1/3 w-1 h-1 bg-gray-200/40 rounded-full animate-float-particle-2"></div>
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-gray-200/40 rounded-full animate-float-particle-3"></div>
      </div>

      {/* Grid Pattern Overlay - TERANG */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.02)_1px,transparent_0)] bg-[length:20px_20px] animate-grid-pulse pointer-events-none"></div>

      <div className="relative z-10">
        {/* Navigation */}
        <nav
          className={`fixed w-full top-0 left-0 z-50 transition-all duration-300 ${
            scrolled
              ? "bg-white/95 backdrop-blur-xl shadow-lg py-3"
              : "bg-white/90 backdrop-blur-lg shadow-sm py-4"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg overflow-hidden bg-white">
                  <div className="relative w-8 h-8">
                    <Image
                      src="/logo.png"
                      alt="Logo Digital Library"
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                    Digital Library
                  </h1>
                  <p className="text-xs text-gray-500">
                    Knowledge at your fingertips
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-8">
                <a
                  href="#features"
                  onClick={(e) => scrollToSection(e, "features")}
                  className="text-gray-600 hover:text-gray-900 transition-all duration-300 font-medium text-sm hover:scale-105 group relative"
                >
                  Fitur
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
                </a>
                <a
                  href="#gallery"
                  onClick={(e) => scrollToSection(e, "gallery")}
                  className="text-gray-600 hover:text-gray-900 transition-all duration-300 font-medium text-sm hover:scale-105 group relative"
                >
                  Gallery 3D
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
                </a>
                <a
                  href="#books"
                  onClick={(e) => scrollToSection(e, "books")}
                  className="text-gray-600 hover:text-gray-900 transition-all duration-300 font-medium text-sm hover:scale-105 group relative"
                >
                  Koleksi
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
                </a>
                <a
                  href="#staff"
                  onClick={(e) => scrollToSection(e, "staff")}
                  className="text-gray-600 hover:text-gray-900 transition-all duration-300 font-medium text-sm hover:scale-105 group relative"
                >
                  Petugas
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
                </a>
                <a
                  href="#testimonials"
                  onClick={(e) => scrollToSection(e, "testimonials")}
                  className="text-gray-600 hover:text-gray-900 transition-all duration-300 font-medium text-sm hover:scale-105 group relative"
                >
                  Testimoni
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
                </a>
                <div className="flex items-center space-x-4">
                  {session ? (
                    <>
                      <Link
                        href="/home"
                        className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-300 text-sm hover:scale-105"
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-300 text-sm hover:scale-105"
                      >
                        Logout
                      </button>
                      {session.user.profile_photo ? (
                        <img
                          src={session.user.profile_photo}
                          alt="Profile"
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gray-800 text-white rounded-full flex items-center justify-center text-sm">
                          {session.user.name?.charAt(0) || "U"}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <Link
                        href="/auth/login"
                        className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-300 text-sm px-4 py-2 rounded-lg hover:bg-gray-100"
                      >
                        Masuk
                      </Link>
                      <Link
                        href="/auth/register"
                        className="bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        Daftar Gratis
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section
          className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[90vh] flex items-center pt-24"
          style={{
            backgroundImage:
              'url("https://png.pngtree.com/thumb_back/fh260/background/20240914/pngtree-smiling-woman-reading-book-in-library-image_16207831.jpg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/80 to-gray-900/70"></div>

          <div className="max-w-7xl mx-auto relative z-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div
                className={`space-y-8 transition-all duration-1000 ${
                  isVisible.hero
                    ? "animate-slide-up"
                    : "opacity-0 translate-y-10"
                }`}
                ref={setSectionRef("hero")}
                id="hero"
              >
                <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                  <span className="block">Temukan Inspirasi</span>
                  <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    di Setiap Halaman
                  </span>
                </h1>

                <p className="text-xl text-gray-200 leading-relaxed">
                  Ribuan buku digital menanti untuk dibaca. Mulai petualangan
                  literasi Anda dan buka pintu menuju dunia pengetahuan yang tak
                  terbatas.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  {session ? (
                    <Link
                      href="/home"
                      className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-white to-gray-200 hover:from-gray-100 hover:to-gray-300 text-gray-900 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                    >
                      Dashboard
                    </Link>
                  ) : (
                    <Link
                      href="/auth/register"
                      className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-white to-gray-200 hover:from-gray-100 hover:to-gray-300 text-gray-900 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                    >
                      Mulai Membaca Sekarang
                    </Link>
                  )}
                  <a
                    href="#features"
                    onClick={(e) => scrollToSection(e, "features")}
                    className="inline-flex items-center justify-center px-8 py-4 border-2 border-white hover:border-gray-200 text-white hover:text-gray-200 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105"
                  >
                    Jelajahi Fitur
                  </a>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
                  {stats.map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-2xl font-bold text-white">
                        {stat.number}
                      </div>
                      <div className="text-sm text-gray-300">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section - Light Gray Background */}
        <section
          id="features"
          className="py-20 relative bg-gray-50"
          ref={setSectionRef("features")}
        >
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Mengapa Memilih{" "}
                <span className="bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                  Digital Library?
                </span>
              </h2>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                Kami menghadirkan pengalaman membaca yang revolusioner dengan
                teknologi terkini untuk memenuhi kebutuhan literasi digital
                Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="group p-8 bg-white rounded-2xl border border-gray-200 hover:border-gray-300 transition-all duration-500 transform hover:-translate-y-2 shadow-lg hover:shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-gray-100/30 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                  <div className="relative z-10 text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center text-white mb-6 mx-auto group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg">
                      <div className="transform group-hover:scale-110 transition-transform duration-500">
                        {feature.icon}
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-gray-800 transition-colors text-center">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors text-justify">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dome Gallery Section - Light Gray Background */}
        <section
          id="gallery"
          className="py-20 bg-gray-100 relative overflow-hidden"
          ref={setSectionRef("gallery")}
        >
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Jelajahi{" "}
                <span className="bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                  Koleksi Buku 3D
                </span>
              </h2>
              <p className="text-xl text-gray-700">
                Geser untuk memutar koleksi 3D, klik untuk memperbesar gambar
              </p>
            </div>

            <div className="relative h-[600px] rounded-3xl overflow-hidden shadow-2xl bg-white">
              <DomeGallery
                images={galleryImages}
                fit={0.6}
                fitBasis="auto"
                minRadius={500}
                maxRadius={800}
                padFactor={0.2}
                overlayBlurColor="rgba(255, 255, 255, 0.8)"
                maxVerticalRotationDeg={15}
                dragSensitivity={25}
                enlargeTransitionMs={400}
                segments={30}
                dragDampening={1.5}
                openedImageWidth="500px"
                openedImageHeight="400px"
                imageBorderRadius="12px"
                openedImageBorderRadius="20px"
                grayscale={false}
                onImageClick={handleGalleryImageClick}
              />

              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-4 text-gray-700 text-sm">
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                  <span>Geser untuk memutar</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                  <span>Klik untuk memperbesar</span>
                </div>
              </div>
            </div>

            <div className="text-center mt-12">
              <button
                onClick={() => handleGalleryImageClick(0)}
                className="inline-flex items-center justify-center space-x-3 px-10 py-5 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white rounded-2xl font-bold text-lg transition-all duration-500 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
              >
                <span>Lihat Detail Buku</span>
                <span className="group-hover:translate-x-2 transition-transform duration-300">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Books Section - WHITE Background */}
        <section
          id="books"
          className="py-20 bg-white relative overflow-hidden"
          ref={setSectionRef("books")}
        >
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Netflix Style Header */}
            <div className="flex items-center justify-between mb-12">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-1 h-10 bg-gray-800 rounded-full"></div>
                  <h2 className="text-3xl font-bold text-gray-900">
                    Sedang Tren Sekarang
                  </h2>
                </div>
                <p className="text-gray-600 text-lg ml-4">
                  Koleksi buku terpopuler minggu ini
                </p>
              </div>
              <Link
                href={session ? "/home" : "/auth/register"}
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-300 flex items-center gap-2 group"
              >
                Lihat Semua
                <span className="text-lg group-hover:translate-x-1 transition-transform duration-300">
                  →
                </span>
              </Link>
            </div>

            {/* Netflix Style Books Grid */}
            <div className="relative">
              {/* Scroll Container */}
              <div className="flex overflow-x-auto pb-10 scrollbar-hide space-x-6">
                {loading ? (
                  // Netflix-style Skeleton Loaders
                  Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex-shrink-0 w-[280px] bg-white rounded-lg overflow-hidden animate-pulse relative border border-gray-200"
                    >
                      <div className="aspect-[2/3] bg-gradient-to-br from-gray-100 to-gray-200"></div>
                      <div className="p-4 space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div className="flex justify-between items-center">
                          <div className="h-6 bg-gray-200 rounded w-20"></div>
                          <div className="h-4 bg-gray-200 rounded w-10"></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : books.length > 0 ? (
                  books.map((book, index) => {
                    // Generate gambar BUKU unik berdasarkan judul buku untuk variasi
                    const bookImages = [
                      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop",
                      "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=600&fit=crop",
                      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=600&fit=crop",
                      "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=600&fit=crop",
                      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop",
                      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop",
                    ];

                    const bookImage = bookImages[index % bookImages.length];
                    const categoryColors = {
                      Teknologi: "bg-gray-100 text-gray-800 border-gray-300",
                      Sejarah: "bg-gray-100 text-gray-800 border-gray-300",
                      Sains: "bg-gray-100 text-gray-800 border-gray-300",
                      Biografi: "bg-gray-100 text-gray-800 border-gray-300",
                      Fiksi: "bg-gray-100 text-gray-800 border-gray-300",
                    };

                    const categoryColor =
                      categoryColors[book.category_name] ||
                      "bg-gray-100 text-gray-800 border-gray-300";

                    return (
                      <div
                        key={book.id}
                        className="group flex-shrink-0 w-[280px] bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-gray-800 transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer relative shadow-lg"
                      >
                        {/* Netflix-style Number Badge */}
                        <div className="absolute top-4 left-4 z-20">
                          <div className="w-8 h-8 bg-gray-900/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                            {index + 1}
                          </div>
                        </div>

                        {/* Book Cover dengan Gambar BUKU */}
                        <div className="relative aspect-[2/3] overflow-hidden">
                          {/* Gambar Buku */}
                          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200">
                            <div className="relative w-full h-full">
                              <Image
                                src={bookImage}
                                alt={book.title}
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                            </div>
                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                          </div>

                          {/* Netflix-style Hover Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            {/* Bottom Info Panel */}
                            <div className="absolute bottom-0 left-0 right-0 p-5 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                              <div className="space-y-3">
                                {/* Rating dan Kategori */}
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1 bg-gray-800/50 backdrop-blur-sm px-2 py-1 rounded">
                                    <span className="text-yellow-400 text-sm">
                                      ★
                                    </span>
                                    <span className="text-white text-sm font-bold">
                                      {book.rating || 4.5}
                                    </span>
                                  </div>
                                  <span
                                    className={`px-2 py-1 text-xs rounded-full font-medium ${categoryColor}`}
                                  >
                                    {book.category_name || "Umum"}
                                  </span>
                                </div>

                                {/* Title - Limited to 2 lines */}
                                <h3 className="text-white font-semibold text-lg line-clamp-2">
                                  {book.title}
                                </h3>

                                {/* Author */}
                                <p className="text-gray-300 text-sm line-clamp-1">
                                  Oleh: {book.author}
                                </p>

                                {/* Stock Status */}
                                <div
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                    book.available_stock > 3
                                      ? "bg-gray-100 text-gray-800"
                                      : book.available_stock > 0
                                      ? "bg-gray-100 text-gray-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  <span
                                    className={`w-2 h-2 rounded-full mr-2 ${
                                      book.available_stock > 3
                                        ? "bg-gray-500"
                                        : book.available_stock > 0
                                        ? "bg-gray-500"
                                        : "bg-red-500"
                                    }`}
                                  ></span>
                                  {book.available_stock > 0
                                    ? `${book.available_stock} tersedia`
                                    : "Habis"}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-2">
                                  <Link
                                    href={session ? "/home" : "/auth/login"}
                                    className="flex-1 bg-gray-800 hover:bg-gray-900 text-white text-center py-2.5 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105"
                                  >
                                    Pinjam Sekarang
                                  </Link>
                                  <button className="w-12 h-12 bg-gray-800/70 hover:bg-gray-700/70 rounded-full flex items-center justify-center text-white border border-gray-700 transition-all duration-300 group/wishlist">
                                    <span className="text-sm font-bold group-hover/wishlist:scale-110 transition-transform">
                                      +
                                    </span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Stock Indicator */}
                          <div className="absolute top-4 right-4">
                            <div
                              className={`px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm border ${
                                book.available_stock > 3
                                  ? "bg-gray-100/90 text-gray-800 border-gray-300"
                                  : book.available_stock > 0
                                  ? "bg-gray-100/90 text-gray-800 border-gray-300"
                                  : "bg-red-100/90 text-red-800 border-red-300"
                              }`}
                            >
                              {book.available_stock > 0
                                ? `${book.available_stock} tersedia`
                                : "Habis"}
                            </div>
                          </div>
                        </div>

                        {/* Quick Info at Bottom */}
                        <div className="p-4">
                          <div className="mb-3">
                            <h3 className="text-gray-900 font-semibold text-lg mb-1 line-clamp-1">
                              {book.title}
                            </h3>
                            <p className="text-gray-600 text-sm line-clamp-1">
                              {book.author}
                            </p>
                          </div>

                          {/* Info Row */}
                          <div className="flex items-center justify-between text-sm">
                            <span
                              className={`px-2 py-1 text-xs rounded-full font-medium ${categoryColor}`}
                            >
                              {book.category_name || "Umum"}
                            </span>
                            <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded">
                              <span className="text-yellow-500">★</span>
                              <span className="text-gray-700 font-medium">
                                {book.rating || 4.5}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Trending Ribbon */}
                        {index < 3 && (
                          <div className="absolute -top-2 -right-2 z-20">
                            <div className="px-4 py-1.5 bg-gradient-to-r from-gray-800 to-gray-900 text-white text-xs font-bold rounded shadow-lg flex items-center gap-1.5">
                              <span className="text-xs">🔥</span>
                              <span>TRENDING</span>
                            </div>
                            <div className="absolute -right-2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-t-[6px] border-t-gray-900"></div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="w-full text-center py-20">
                    <div className="text-gray-500 text-lg">
                      Tidak ada buku tersedia
                    </div>
                  </div>
                )}
              </div>

              {/* Scroll Indicator */}
              <div className="flex justify-center gap-2 mt-8">
                {books.slice(0, Math.min(5, books.length)).map((_, index) => (
                  <div
                    key={index}
                    className="w-10 h-1 rounded-full bg-gray-300 hover:bg-gray-400 transition-all duration-300 cursor-pointer hover:w-12"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Staff Section - Foto di Kiri, Info di Kanan - Light Gray Background */}
        <section
          id="staff"
          className="py-20 bg-gray-50 relative"
          ref={setSectionRef("staff")}
        >
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Kenali{" "}
                <span className="bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                  Tim Kami
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Profesional berpengalaman yang siap membantu kebutuhan literasi
                Anda
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Foto Pegawai di Kiri */}
                <div className="p-8 lg:p-12 bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
                  <div className="relative z-10">
                    {/* Foto Profil */}
                    <div className="mb-8">
                      <div className="w-64 h-64 mx-auto rounded-2xl overflow-hidden border-4 border-white shadow-2xl bg-gray-200">
                        <div className="relative w-full h-full">
                          <Image
                            src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&h=800&fit=crop"
                            alt={staffMember.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Experience Badge */}
                    <div className="text-center">
                      <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-full shadow-lg">
                        <span className="font-bold mr-2">📚</span>
                        <span className="font-semibold">
                          {staffMember.experience}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info di Kanan */}
                <div className="p-8 lg:p-12">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-2">
                        {staffMember.name}
                      </h3>
                      <div className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-800 rounded-full text-sm font-semibold">
                        {staffMember.position}
                      </div>
                    </div>

                    <div className="pt-4">
                      <h4 className="text-xl font-semibold text-gray-900 mb-4">
                        Tentang
                      </h4>
                      <p className="text-gray-600 leading-relaxed text-justify">
                        {staffMember.description}
                      </p>
                    </div>

                    <div className="pt-4">
                      <h4 className="text-xl font-semibold text-gray-900 mb-4">
                        Bidang Keahlian
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {staffMember.expertise.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-300"
                          >
                            <span className="text-gray-600 mr-3">✓</span>
                            <span className="text-gray-700">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                          <span className="text-gray-600 text-sm">
                            Tersedia untuk konsultasi
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                          <span className="text-gray-600 text-sm">
                            Spesialis koleksi digital
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section - WHITE Background */}
        <section className="py-20 bg-white relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(0,0,0,0.02),transparent_50%)]"></div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Manfaat Bergabung dengan{" "}
                <span className="bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                  Digital Library
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Dapatkan pengalaman membaca yang lebih baik dengan berbagai
                keuntungan eksklusif
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {benefits.map((benefit, index) => (
                <div
                  key={index}
                  className="group p-8 bg-white rounded-2xl border border-gray-200 hover:border-gray-300 transition-all duration-500 transform hover:-translate-y-2 shadow-lg hover:shadow-2xl text-center"
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center text-2xl text-white mb-6 mx-auto group-hover:scale-110 transition-transform duration-500">
                    {benefit.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 text-justify">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section - Light Gray Background */}
        <section
          id="testimonials"
          className="py-20 bg-gray-50 relative"
          ref={setSectionRef("testimonials")}
        >
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Apa Kata{" "}
                <span className="bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                  Pengguna Kami?
                </span>
              </h2>
              <p className="text-xl text-gray-600">
                Dengarkan pengalaman langsung dari komunitas pembaca kami
              </p>
            </div>

            <div className="relative max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {testimonials.map((testimonial, index) => (
                  <div
                    key={index}
                    className="group bg-white rounded-2xl border border-gray-200 hover:border-gray-300 transition-all duration-500 transform hover:-translate-y-2 shadow-lg hover:shadow-xl p-8"
                  >
                    <div className="flex items-center mb-6">
                      <div className="w-16 h-16 bg-gradient-to-r from-gray-800 to-gray-900 rounded-full flex items-center justify-center text-2xl text-white mr-4">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-lg">
                          {testimonial.name}
                        </div>
                        <div className="text-gray-600 text-sm">
                          {testimonial.role}
                        </div>
                        <div className="flex mt-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className="text-yellow-400 text-sm">
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute -top-2 -left-2 text-3xl text-gray-200">
                        &ldquo;
                      </div>
                      <p className="text-gray-700 leading-relaxed text-justify pl-4">
                        {testimonial.text}
                      </p>
                      <div className="absolute -bottom-2 -right-2 text-3xl text-gray-200">
                        &rdquo;
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section - Gray Gradient Background */}
        <section className="py-20 bg-gradient-to-r from-gray-800 to-gray-900 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.1)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.1)_75%)] bg-[length:30px_30px]"></div>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <div className="space-y-8">
              <h2 className="text-4xl font-bold text-white mb-6">
                Siap Memulai Perjalanan Membaca Anda?
              </h2>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                Bergabung dengan ribuan pembaca lainnya dan temukan dunia
                pengetahuan tanpa batas. Gratis, mudah, dan tersedia 24/7.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link
                  href="/auth/register"
                  className="inline-flex items-center justify-center px-10 py-5 bg-white text-gray-900 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
                >
                  Daftar Sekarang - Gratis!
                </Link>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center justify-center px-10 py-5 border-2 border-white text-white rounded-2xl font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-300 transform hover:scale-105"
                >
                  Masuk ke Akun
                </Link>
              </div>
              <p className="text-gray-400 mt-6 text-sm">
                Tidak perlu kartu kredit • Setup dalam 2 menit • Bebas biaya
              </p>
            </div>
          </div>
        </section>

        {/* Footer - Light Gray Background */}
        <footer className="bg-gray-50 text-gray-800 py-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.05)_25%,rgba(0,0,0,0.05)_50%,transparent_50%,transparent_75%,rgba(0,0,0,0.05)_75%)] bg-[length:20px_20px]"></div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg overflow-hidden bg-white">
                    <div className="relative w-10 h-10">
                      <Image
                        src="/logo.png"
                        alt="Logo Digital Library"
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-xl text-gray-900">
                      Digital Library
                    </div>
                    <div className="text-gray-600 text-sm">
                      Knowledge for Everyone
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed text-justify">
                  Platform perpustakaan digital terdepan yang menghubungkan
                  pembaca dengan pengetahuan tanpa batas.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-6">
                  Navigasi
                </h3>
                <ul className="space-y-3">
                  <li>
                    <a
                      href="#features"
                      onClick={(e) => scrollToSection(e, "features")}
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Beranda
                    </a>
                  </li>
                  <li>
                    <a
                      href="#features"
                      onClick={(e) => scrollToSection(e, "features")}
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Fitur
                    </a>
                  </li>
                  <li>
                    <a
                      href="#gallery"
                      onClick={(e) => scrollToSection(e, "gallery")}
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Gallery 3D
                    </a>
                  </li>
                  <li>
                    <a
                      href="#books"
                      onClick={(e) => scrollToSection(e, "books")}
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Koleksi
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-6">Akun</h3>
                <ul className="space-y-3">
                  <li>
                    <Link
                      href="/auth/login"
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Masuk
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/auth/register"
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Daftar
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/home"
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/profile"
                      className="text-gray-600 hover:text-gray-900 transition-colors text-sm flex items-center"
                    >
                      Profile
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-6">Kontak</h3>
                <ul className="space-y-3 text-gray-600 text-sm">
                  <li className="flex items-center">
                    support@digitallibrary.com
                  </li>
                  <li className="flex items-center">(021) 1234-5678</li>
                  <li className="flex items-center">Jakarta, Indonesia</li>
                </ul>

                <div className="mt-8">
                  <h4 className="font-medium text-gray-900 mb-4">
                    Follow Kami
                  </h4>
                  <div className="flex space-x-4">
                    {["F", "T", "I", "Y"].map((icon, index) => (
                      <button
                        key={index}
                        className="w-10 h-10 bg-gray-800 hover:bg-gray-900 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 text-white font-medium"
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-300 mt-12 pt-8 text-center text-gray-500 text-sm">
              <p>
                &copy; 2024 Digital Library. All rights reserved. Made with ❤️
                for readers.
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Image Zoom Modal - SIMPLE VERSION dengan Back Button */}
      {selectedGalleryImage !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
          {/* Back Button - Top Left */}
          <button
            onClick={closeImageModal}
            className="absolute top-8 left-8 z-20 flex items-center space-x-2 text-white hover:text-gray-300 transition-colors duration-300"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span className="font-medium">Kembali ke Landing Page</span>
          </button>

          {/* Close Button - Top Right */}
          <button
            onClick={closeImageModal}
            className="absolute top-8 right-8 z-20 w-12 h-12 bg-gray-800 hover:bg-gray-900 rounded-full flex items-center justify-center text-white text-xl transition-all duration-300 hover:scale-110"
          >
            ✕
          </button>

          {/* Image Container */}
          <div className="relative w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative aspect-video bg-black">
              <div className="relative w-full h-full">
                <Image
                  src={galleryImages[selectedGalleryImage].src}
                  alt={galleryImages[selectedGalleryImage].alt}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Image Info */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent p-6">
              <div className="text-white">
                <h3 className="text-2xl font-bold mb-2">
                  {galleryImages[selectedGalleryImage].alt}
                </h3>
                <div className="flex items-center justify-between">
                  <p className="text-gray-300">
                    Gambar {selectedGalleryImage + 1} dari{" "}
                    {galleryImages.length}
                  </p>
                  <div className="flex items-center space-x-2 text-gray-400">
                    <span className="text-sm">Press ESC to close</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Navigation */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 overflow-x-auto py-3 max-w-4xl">
            {galleryImages.map((img, index) => (
              <button
                key={index}
                onClick={() => setSelectedGalleryImage(index)}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                  index === selectedGalleryImage
                    ? "border-white scale-110"
                    : "border-transparent hover:border-white/50"
                }`}
              >
                <div className="relative w-full h-full">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    className="object-cover"
                  />
                </div>
                <div
                  className={`absolute inset-0 ${
                    index === selectedGalleryImage
                      ? "bg-black/30"
                      : "bg-black/50 hover:bg-black/30"
                  } transition-all duration-300`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Animations CSS */}
      <style jsx>{`
        @keyframes float-slow {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
          }
        }
        @keyframes float-medium {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-15px) rotate(90deg);
          }
        }
        @keyframes float-fast {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes float-particle-1 {
          0%,
          100% {
            transform: translate(0, 0);
          }
          25% {
            transform: translate(100px, -50px);
          }
          50% {
            transform: translate(50px, -100px);
          }
          75% {
            transform: translate(-50px, -50px);
          }
        }
        @keyframes float-particle-2 {
          0%,
          100% {
            transform: translate(0, 0);
          }
          33% {
            transform: translate(-80px, 60px);
          }
          66% {
            transform: translate(60px, 80px);
          }
        }
        @keyframes float-particle-3 {
          0%,
          100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(120px, -30px);
          }
        }
        @keyframes grid-pulse {
          0%,
          100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.1;
          }
        }
        @keyframes slide-up {
          0% {
            transform: translateY(30px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-float-slow {
          animation: float-slow 6s ease-in-out infinite;
        }
        .animate-float-medium {
          animation: float-medium 4s ease-in-out infinite;
        }
        .animate-float-fast {
          animation: float-fast 3s ease-in-out infinite;
        }
        .animate-float-particle-1 {
          animation: float-particle-1 8s ease-in-out infinite;
        }
        .animate-float-particle-2 {
          animation: float-particle-2 6s ease-in-out infinite;
        }
        .animate-float-particle-3 {
          animation: float-particle-3 10s ease-in-out infinite;
        }
        .animate-grid-pulse {
          animation: grid-pulse 4s ease-in-out infinite;
        }
        .animate-slide-up {
          animation: slide-up 0.8s ease-out;
        }
        /* Hide scrollbar */
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
