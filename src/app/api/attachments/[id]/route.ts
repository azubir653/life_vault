import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";
import { readStored, removeStored } from "@/lib/uploads";

export const runtime = "nodejs";
type Params = { params: Promise<{ id: string }> };

// GET /api/attachments/[id] — stream the file (access-checked)
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const user = await requireUser().catch(() => null);
  if (!user) return new Response("unauthorized", { status: 401 });

  const att = await prisma.attachment.findUnique({
    where: { id },
    include: { row: { select: { spaceId: true } } },
  });
  if (!att) return new Response("not found", { status: 404 });
  try {
    await requireSpaceAccess(att.row.spaceId, user);
  } catch {
    return new Response("not found", { status: 404 });
  }

  const buf = await readStored(att.storedName);
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": att.mime,
      "Content-Disposition": `inline; filename="${encodeURIComponent(att.filename)}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}

// DELETE /api/attachments/[id] — remove file + record (write access)
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const att = await prisma.attachment.findUnique({
      where: { id },
      include: { row: { select: { spaceId: true } } },
    });
    if (!att) throw new HttpError(404, "attachment not found");
    await requireSpaceAccess(att.row.spaceId, user, { write: true });
    await removeStored(att.storedName);
    await prisma.attachment.delete({ where: { id } });
    return { ok: true };
  });
}
