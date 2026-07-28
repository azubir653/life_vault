import { prisma } from "@/lib/prisma";
import { parseColumns, ValidationError, type ColumnDef } from "@/lib/columns";
import { handle, isSection } from "@/lib/api";
import {
  requireUser,
  requireSpaceAccess,
  requireSpaceManage,
  canManageSpace,
} from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// GET /api/spaces/[id] — one space with its rows + the caller's permissions
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const space = await requireSpaceAccess(id, user);
    const full = await prisma.space.findUnique({
      where: { id },
      include: { rows: { orderBy: { createdAt: "asc" } } },
    });
    const canManage = canManageSpace(space, user);
    // canWrite: managers (owner/admin) always; shared editors only when not locked
    let canWrite = canManage;
    if (!canWrite && space.section === "family" && !space.locked) {
      const access = await prisma.spaceAccess.findUnique({
        where: { spaceId_userId: { spaceId: id, userId: user.id } },
      });
      canWrite = access?.level === "editor";
    }
    return { ...full, canManage, canWrite };
  });
}

// PATCH /api/spaces/[id] — update name/section/icon/columns
export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    await requireSpaceManage(id, user);
    const body = await req.json();
    const data: {
      name?: string;
      section?: "personal" | "family";
      icon?: string | null;
      columns?: ColumnDef[];
      pinned?: boolean;
      locked?: boolean;
    } = {};
    if (body.pinned !== undefined) data.pinned = Boolean(body.pinned);
    if (body.locked !== undefined) data.locked = Boolean(body.locked);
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
    await requireSpaceManage(id, user);
    await prisma.space.delete({ where: { id } });
    return { ok: true };
  });
}
