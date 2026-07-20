import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { parseRowData, type ColumnDef } from "@/lib/columns";
import { handle } from "@/lib/api";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// POST /api/spaces/[id]/rows — add a row { data }
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const space = await requireSpaceAccess(id, user, { write: true });
    const body = await req.json();
    const data = parseRowData(body?.data ?? {}, space.columns as ColumnDef[]);
    return prisma.row.create({
      data: { spaceId: id, data: data as Prisma.InputJsonValue },
    });
  });
}
