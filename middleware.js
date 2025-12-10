// middleware.js
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request) {
  const token = await getToken({ req: request });
  const { pathname } = request.nextUrl;

  // Proteksi route admin
  if (pathname.startsWith("/dashboard/admin")) {
    if (!token || token.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Proteksi route guru (guru dan petugas bisa akses)
  if (pathname.startsWith("/dashboard/guru")) {
    if (!token || (token.role !== "guru" && token.role !== "petugas")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Proteksi route siswa
  if (pathname.startsWith("/dashboard/siswa")) {
    if (!token || token.role !== "siswa") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Proteksi route home (harus login, hanya untuk umum)
  if (pathname === "/home") {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    // Redirect role lain ke dashboard mereka
    if (token.role === "admin") {
      return NextResponse.redirect(new URL("/dashboard/admin", request.url));
    }
    if (token.role === "guru" || token.role === "petugas") {
      return NextResponse.redirect(new URL("/dashboard/guru", request.url));
    }
    if (token.role === "siswa") {
      return NextResponse.redirect(new URL("/dashboard/siswa", request.url));
    }
    // Umum users can access /home
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/home"],
};
