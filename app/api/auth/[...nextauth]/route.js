import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { query } from "@/lib/database";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        nip: { label: "NIP", type: "text" },
        nipd: { label: "NIPD", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials) return null;

          let user = null;
          const { email, nip, nipd, password } = credentials;

          // Support both nip and nipd for backward compatibility
          const identifier = email || nip || nipd;
          
          if (!identifier || !password) {
            return null;
          }

          // Query user from database
          if (email) {
            const users = await query(
              `SELECT u.*, r.name as role_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               WHERE u.email = ? AND u.status = 'active'`,
              [email]
            );
            user = users[0];
          } else if (nip || nipd) {
            // Use nip column (database uses 'nip' not 'nipd')
            const users = await query(
              `SELECT u.*, r.name as role_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               WHERE u.nip = ? AND u.status = 'active'`,
              [nip || nipd]
            );
            user = users[0];
          }

          if (!user) {
            console.log("❌ User not found");
            return null;
          }

          if (!user.password_hash) {
            console.log("❌ User has no password_hash");
            return null;
          }

          // Debug: log password hash info (first 20 chars only for security)
          console.log("🔍 Password hash (first 20 chars):", user.password_hash.substring(0, 20));
          console.log("🔍 Password hash length:", user.password_hash.length);

          // Verify password
          const isValidPassword = await bcrypt.compare(
            password,
            user.password_hash
          );

          if (!isValidPassword) {
            console.log("❌ Password verification failed");
            console.log("🔍 Input password:", password ? "***provided***" : "missing");
            return null;
          }

          console.log("✅ Login successful for:", user.email || user.nip);

          return {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            nip: user.nip || null,
            role: user.role_name,
            profile_photo: user.profile_photo,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.email = user.email;
        token.name = user.name;
        token.nip = user.nip;
        token.profile_photo = user.profile_photo;
      }
      return token;
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.nip = token.nip;
        session.user.profile_photo = token.profile_photo;
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
    signOut: "/",
    error: "/auth/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET || "test-secret-123456789",
  debug: true, // Enable debug mode
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
