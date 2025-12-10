// app/api/auth/[...nextauth]/route.js
export const authOptions = {
  // ... other config ...

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.nip = user.nip;
        token.profile_photo = user.profile_photo;
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.nip = token.nip;
        session.user.profile_photo = token.profile_photo;
      }
      return session;
    },

    // Redirect hanya untuk signout
    async redirect({ url, baseUrl }) {
      // Jika logout, redirect ke landing page
      if (url.includes("/api/auth/signout")) {
        return `${baseUrl}`;
      }
      // Biarkan NextAuth handle redirect default
      return url;
    },
  },

  pages: {
    signIn: "/auth/login",
    signOut: "/",
    error: "/auth/error",
  },

  // ... rest of config
};
