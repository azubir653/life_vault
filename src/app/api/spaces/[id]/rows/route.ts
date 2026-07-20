import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { parseRowData, ValidationError, type ColumnDef } from "@/lib/columns";
import { handle } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

// POST /api/spaces/[id]/rows — add a row { data }
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const space = await prisma.space.findUnique({ where: { id } });
    if (!space) throw new ValidationError("space not found");
    const body = await req.json();
    const data = parseRowData(body?.data ?? {}, space.columns as ColumnDef[]);
    return prisma.row.create({
      data: { spaceId: id, data: data as Prisma.InputJsonValue },
    });
  });
}
