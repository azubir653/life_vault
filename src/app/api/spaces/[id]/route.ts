import { prisma } from "@/lib/prisma";
import { parseColumns, ValidationError, type ColumnDef } from "@/lib/columns";
import { handle, isSection } from "@/lib/api";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// GET /api/spaces/[id] — one space with its rows (access-checked)
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    await requireSpaceAccess(id, user);
    return prisma.space.findUnique({
      where: { id },
      include: { rows: { orderBy: { createdAt: "asc" } } },
    });
  });
}

// PATCH /api/spaces/[id] — update name/section/icon/columns
export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    await requireSpaceAccess(id, user, { write: true });
    const body = await req.json();
    const data: {
      name?: string;
      section?: "personal" | "family";
      icon?: string | null;
      columns?: ColumnDef[];
    } = {};
    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim())
        throw new ValidationError("name must be non-empty");
      data.name = body.name.trim();
    }
    if (body.section !== undefined) {
      if (!isSection(body.section)) throw new ValidationError("invalid section");
      data.section = body.section;
    }
    if (body.icon !== undefined)
      data.icon = typeof body.icon === "string" ? body.icon : null;
    if (body.columns !== undefined) data.columns = parseColumns(body.columns);
    return prisma.space.update({ where: { id }, data });
  });
}

// DELETE /api/spaces/[id] — delete space (rows cascade)
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    await requireSpaceAccess(id, user, { write: true });
    await prisma.space.delete({ where: { id } });
    return { ok: true };
  });
}
