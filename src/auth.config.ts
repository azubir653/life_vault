import type { NextAuthConfig } from "next-auth";

// Edge-safe config (no prisma/bcrypt) — shared by middleware and the full
// node auth. Providers are added in auth.ts. See Auth.js "split config".
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    // Page protection for middleware: only /login is public (api excluded via matcher).
    authorized({ auth }) {
      return !!auth?.user;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role;
        token.uid = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
