import { handlers } from "@/auth";

// Auth.js expects its handlers under /api/auth/*. Runtime is node
// (bcrypt + prisma live in the Credentials authorize).
export const { GET, POST } = handlers;
export const runtime = "nodejs";
