import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// DELETE /api/reminders/[id] — remove a reminder (needs write access to its space)
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const reminder = await prisma.reminder.findUnique({
      where: { id },
      include: { row: true },
    });
    if (!reminder) throw new HttpError(404, "reminder not found");
    await requireSpaceAccess(reminder.row.spaceId, user, { write: true });
    await prisma.reminder.delete({ where: { id } });
    return { ok: true };
  });
}
