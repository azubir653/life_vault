import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { handle } from "@/lib/api";
import { ValidationError, type ColumnDef } from "@/lib/columns";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// POST /api/spaces/[id]/reset-column { columnId }
// Unchecks a Yes/No column across every row — reusable checklists (e.g. reset
// a grocery list's "Picked" ticks for the next shopping trip). Editors allowed.
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const space = await requireSpaceAccess(id, user, { write: true });
    const body = await req.json();
    const col = (space.columns as ColumnDef[]).find((c) => c.id === body?.columnId);
    if (!col || col.type !== "yesno")
      throw new ValidationError("reset only applies to a Yes/No column");

    const rows = await prisma.row.findMany({ where: { spaceId: id } });
    await prisma.$transaction(
      rows.map((r) => {
        const data = { ...((r.data ?? {}) as Record<string, unknown>), [col.id]: false };
        return prisma.row.update({
          where: { id: r.id },
          data: { data: data as Prisma.InputJsonValue },
        });
      }),
    );
    return { reset: rows.length };
  });
}
