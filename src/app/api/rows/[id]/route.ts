import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { parseRowData, type ColumnDef } from "@/lib/columns";
import { handle } from "@/lib/api";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/rows/[id] — update a row { data }
export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    const space = await requireSpaceAccess(row.spaceId, user, { write: true });
    const body = await req.json();
    const data = parseRowData(body?.data ?? {}, space.columns as ColumnDef[]);
    return prisma.row.update({
      where: { id },
      data: { data: data as Prisma.InputJsonValue },
    });
  });
}

// DELETE /api/rows/[id]
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user, { write: true });
    await prisma.row.delete({ where: { id } });
    return { ok: true };
  });
}
