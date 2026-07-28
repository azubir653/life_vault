import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { requireUser, visibleSpacesWhere } from "@/lib/guard";

// GET /api/tags — all tags with a count of rows the user can actually see
export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const spaces = await prisma.space.findMany({
      where: visibleSpacesWhere(user),
      select: { id: true },
    });
    const ids = spaces.map((s) => s.id);
    if (ids.length === 0) return [];

    const groups = await prisma.rowTag.groupBy({
      by: ["tagId"],
      where: { row: { spaceId: { in: ids } } },
      _count: { tagId: true },
    });
    if (groups.length === 0) return [];

    const tags = await prisma.tag.findMany({
      where: { id: { in: groups.map((g) => g.tagId) } },
    });
    const countBy = new Map(groups.map((g) => [g.tagId, g._count.tagId]));
    return tags
      .map((t) => ({ id: t.id, name: t.name, count: countBy.get(t.id) ?? 0 }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  });
}
