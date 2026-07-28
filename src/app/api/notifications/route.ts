import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { requireUser } from "@/lib/guard";

// GET /api/notifications — my notifications (newest 50) + unread count
export async function GET() {
  return handle(async () => {
    const me = await requireUser();
    const [items, unread] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: me.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.notification.count({ where: { userId: me.id, read: false } }),
    ]);
    return { items, unread };
  });
}

// POST /api/notifications — send. Admin can broadcast ({ toAll:true }) or DM
// anyone; members can DM one user ({ toUserId }). §08.
export async function POST(req: Request) {
  return handle(async () => {
    const me = await requireUser();
    const body = await req.json();
    const title = String(body?.title ?? "").trim();
    if (!title) throw new ValidationError("title required");
    const text = body?.body ? String(body.body) : null;
    const link = body?.link ? String(body.link) : null;

    let recipients: string[];
    if (body?.toAll) {
      if (me.role !== "admin")
        throw new ValidationError("only admin can broadcast");
      const users = await prisma.user.findMany({ select: { id: true } });
      recipients = users.map((u) => u.id).filter((id) => id !== me.id);
    } else {
      const to = String(body?.toUserId ?? "");
      if (!to) throw new ValidationError("toUserId or toAll required");
      const target = await prisma.user.findUnique({ where: { id: to } });
      if (!target) throw new ValidationError("recipient not found");
      recipients = [to];
    }
    if (recipients.length === 0) return { sent: 0 };

    await prisma.notification.createMany({
      data: recipients.map((userId) => ({
        userId,
        kind: body?.toAll ? ("notice" as const) : ("message" as const),
        title,
        body: text,
        link,
        fromId: me.id,
      })),
    });
    return { sent: recipients.length };
  });
}
