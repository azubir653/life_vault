import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { requireUser } from "@/lib/guard";
import type { ColumnDef } from "@/lib/columns";

// GET /api/dashboard — summary of spaces the user can see + recent activity.
export async function GET() {
  return handle(async () => {
    const user = await requireUser();

    const spaces = await prisma.space.findMany({
      where: {
        OR: [{ section: "family" }, { section: "personal", ownerId: user.id }],
      },
      include: { _count: { select: { rows: true } } },
      orderBy: { updatedAt: "desc" },
    });

    const visibleIds = spaces.map((s) => s.id);
    const recentRows =
      visibleIds.length === 0
        ? []
        : await prisma.row.findMany({
            where: { spaceId: { in: visibleIds } },
            orderBy: { updatedAt: "desc" },
            take: 8,
            include: { space: { select: { id: true, name: true, icon: true, columns: true } } },
          });

    return {
      spaces: spaces.map((s) => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
        section: s.section,
        rowCount: s._count.rows,
        updatedAt: s.updatedAt,
      })),
      recent: recentRows.map((r) => {
        const cols = r.space.columns as ColumnDef[];
        const firstCol = cols[0];
        const rowData = (r.data ?? {}) as Record<string, unknown>;
        const title = firstCol ? rowData[firstCol.id] : null;
        return {
          id: r.id,
          spaceId: r.space.id,
          spaceName: r.space.name,
          spaceIcon: r.space.icon,
          title: title == null || title === "" ? null : String(title),
          updatedAt: r.updatedAt,
        };
      }),
    };
  });
}
