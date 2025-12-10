// app/api/auth/config.js
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { query } from "@/lib/database";

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        nipd: { label: "NIPD", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials) return null;

          let user = null;
          const { email, nipd, password } = credentials;

          if (!email && !nipd) return null;
          if (!password) return null;

          if (email) {
            const users = await query(
              `SELECT u.*, r.name as role_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               WHERE u.email = ?`,
              [email]
            );
            user = users[0];
          } else if (nipd) {
            const users = await query(
              `SELECT u.*, r.name as role_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               WHERE u.nipd = ?`,
              [nipd]
            );
            user = users[0];
          }

          if (!user) return null;

          const isValidPassword = await bcrypt.compare(
            password,
            user.password_hash
          );

          if (!isValidPassword) return null;

          return {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            nipd: user.nipd,
            role: user.role_name,
            profile_photo: user.profile_photo,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.nipd = user.nipd;
        token.profile_photo = user.profile_photo;
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.nipd = token.nipd;
        session.user.profile_photo = token.profile_photo;
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
    signUp: "/auth/register",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};
