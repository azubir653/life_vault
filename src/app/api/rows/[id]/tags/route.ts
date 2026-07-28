import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

// GET /api/rows/[id]/tags — tags on a row
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user);
    const links = await prisma.rowTag.findMany({
      where: { rowId: id },
      include: { tag: true },
    });
    return links.map((l) => ({ id: l.tag.id, name: l.tag.name }));
  });
}

// POST /api/rows/[id]/tags — add a tag by name (create-or-reuse)
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user, { write: true });

    const body = await req.json();
    const name = String(body?.name ?? "").trim().toLowerCase();
    if (!name) throw new ValidationError("tag name required");
    if (name.length > 40) throw new ValidationError("tag too long");

    const tag = await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    await prisma.rowTag.upsert({
      where: { rowId_tagId: { rowId: id, tagId: tag.id } },
      update: {},
      create: { rowId: id, tagId: tag.id },
    });
    return { id: tag.id, name: tag.name };
  });
}
