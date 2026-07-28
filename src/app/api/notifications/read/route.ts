import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { requireUser } from "@/lib/guard";

// POST /api/notifications/read { id? } — mark one (id) or all mine as read.
export async function POST(req: Request) {
  return handle(async () => {
    const me = await requireUser();
    const body = await req.json().catch(() => ({}));
    const id = body?.id ? String(body.id) : null;
    const res = await prisma.notification.updateMany({
      where: { userId: me.id, read: false, ...(id ? { id } : {}) },
      data: { read: true },
    });
    return { updated: res.count };
  });
}
