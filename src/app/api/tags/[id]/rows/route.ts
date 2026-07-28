import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { requireUser, visibleSpacesWhere } from "@/lib/guard";
import type { ColumnDef } from "@/lib/columns";

type Params = { params: Promise<{ id: string }> };

// GET /api/tags/[id]/rows — rows carrying this tag, across spaces the user can see
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const spaces = await prisma.space.findMany({
      where: visibleSpacesWhere(user),
      select: { id: true },
    });
    const ids = spaces.map((s) => s.id);
    if (ids.length === 0) return [];

    const rows = await prisma.row.findMany({
      where: { spaceId: { in: ids }, tags: { some: { tagId: id } } },
      include: { space: { select: { id: true, name: true, icon: true, columns: true } } },
      orderBy: { updatedAt: "desc" },
    });

    return rows.map((r) => {
      const cols = r.space.columns as ColumnDef[];
      const data = (r.data ?? {}) as Record<string, unknown>;
      const title = cols[0] ? data[cols[0].id] : null;
      return {
        rowId: r.id,
        spaceId: r.space.id,
        spaceName: r.space.name,
        spaceIcon: r.space.icon,
        title: title == null || title === "" ? null : String(title),
      };
    });
  });
}
