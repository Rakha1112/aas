// auth.config.js (di root project, sejajar dengan app folder)
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { query } from "@/lib/database";

// Pastikan environment variables sudah terkonfigurasi
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "user@example.com",
        },
        nipd: { label: "NIPD", type: "text", placeholder: "NIPD" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          // Validasi input
          if (!credentials) {
            throw new Error("No credentials provided");
          }

          let user = null;
          const { email, nipd, password } = credentials;

          // Pastikan salah satu identifier disediakan
          if (!email && !nipd) {
            throw new Error("Email atau NIPD diperlukan");
          }

          if (!password) {
            throw new Error("Password diperlukan");
          }

          if (email) {
            // Login dengan email
            const users = await query(
              `SELECT u.*, r.name as role_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               WHERE u.email = ? AND u.deleted_at IS NULL`,
              [email]
            );
            user = users[0];
          } else if (nipd) {
            // Login dengan NIPD
            const users = await query(
              `SELECT u.*, r.name as role_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               WHERE u.nipd = ? AND u.deleted_at IS NULL`,
              [nipd]
            );
            user = users[0];
          }

          if (!user) {
            console.error("User tidak ditemukan");
            return null;
          }

          // Verifikasi password
          const isValidPassword = await bcrypt.compare(
            password,
            user.password_hash
          );

          if (!isValidPassword) {
            console.error(
              "Password salah untuk user:",
              user.email || user.nipd
            );
            return null;
          }

          // Cek apakah akun aktif
          if (user.status !== "active") {
            console.error("Akun tidak aktif");
            return null;
          }

          // Return user object untuk session
          return {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            nipd: user.nipd,
            role: user.role_name,
            profile_photo: user.profile_photo,
            phone: user.phone,
            address: user.address,
            class_id: user.class_id,
            school_id: user.school_id,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
    // Google Provider hanya jika credentials tersedia
    ...(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: GOOGLE_CLIENT_ID,
            clientSecret: GOOGLE_CLIENT_SECRET,
            authorization: {
              params: {
                prompt: "consent",
                access_type: "offline",
                response_type: "code",
              },
            },
          }),
        ]
      : []),
  ],

  callbacks: {
    async jwt({ token, user, account, profile }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.nipd = user.nipd;
        token.profile_photo = user.profile_photo;
        token.accessToken = account?.access_token;
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.nipd = token.nipd;
        session.user.profile_photo = token.profile_photo;
        session.accessToken = token.accessToken;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      // Redirect ke halaman setelah login berhasil
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return baseUrl;
    },
  },

  pages: {
    signIn: "/auth/login",
    signUp: "/auth/register",
    error: "/auth/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-change-in-production",
};
