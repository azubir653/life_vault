import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { requireUser } from "@/lib/guard";

// GET /api/notifications/recipients — everyone but me (for the compose picker).
export async function GET() {
  return handle(async () => {
    const me = await requireUser();
    const users = await prisma.user.findMany({
      where: { id: { not: me.id } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    });
    return users;
  });
}
