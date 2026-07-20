import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Page protection via the edge-safe config (no prisma/bcrypt).
// Unauthenticated users hitting a protected page are redirected to /login.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Protect pages only. All /api is excluded — route guards return 401 JSON.
  matcher: ["/((?!api|login|_next/static|_next/image|favicon.ico).*)"],
};
