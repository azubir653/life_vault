import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string; tagId: string }> };

// DELETE /api/rows/[id]/tags/[tagId] — remove a tag from a row (write access)
export async function DELETE(_req: Request, { params }: Params) {
  const { id, tagId } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user, { write: true });
    await prisma.rowTag.deleteMany({ where: { rowId: id, tagId } });
    return { ok: true };
  });
}
