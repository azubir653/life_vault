import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Page protection via the edge-safe config (no prisma/bcrypt).
// Unauthenticated users hitting a protected page are redirected to /login.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Protect pages only. Exclude /api (guards handle it) + public PWA assets.
  matcher: [
    "/((?!api|login|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icon|apple-icon).*)",
  ],
};
