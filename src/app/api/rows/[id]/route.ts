import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { parseRowData, ValidationError, type ColumnDef } from "@/lib/columns";
import { handle } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/rows/[id] — update a row { data }
export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const row = await prisma.row.findUnique({
      where: { id },
      include: { space: true },
    });
    if (!row) throw new ValidationError("row not found");
    const body = await req.json();
    const data = parseRowData(body?.data ?? {}, row.space.columns as ColumnDef[]);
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
    await prisma.row.delete({ where: { id } });
    return { ok: true };
  });
}
