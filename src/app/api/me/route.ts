import { handle } from "@/lib/api";
import { requireUser } from "@/lib/guard";
import { auth } from "@/auth";

// GET /api/me — current signed-in user (for the sidebar). 401 if not signed in.
export async function GET() {
  return handle(async () => {
    const u = await requireUser();
    const session = await auth();
    return { id: u.id, email: u.email, role: u.role, name: session?.user?.name ?? null };
  });
}
