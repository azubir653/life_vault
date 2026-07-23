import { prisma } from "@/lib/prisma";
import type { ColumnDef } from "@/lib/columns";
import { computeFire, offsetLabel } from "@/lib/reminders";
import { visibleSpacesWhere } from "@/lib/guard";

export type ReminderItem = {
  id: string;
  rowId: string;
  spaceId: string;
  spaceName: string;
  spaceIcon: string | null;
  title: string | null;
  columnName: string;
  offset: string;
  note: string | null;
  fire: string; // ISO
  daysUntil: number;
  overdue: boolean;
};

// Collect every reminder in spaces this user can see, resolved to fire dates.
// Visibility (personal isolation + per-space sharing) is enforced by the query.
export async function collectReminders(
  user: { id: string; role: string },
  now: Date,
): Promise<ReminderItem[]> {
  const spaces = await prisma.space.findMany({
    where: visibleSpacesWhere(user),
    select: { id: true, name: true, icon: true, columns: true },
  });
  const spaceMap = new Map(spaces.map((s) => [s.id, s]));
  const ids = spaces.map((s) => s.id);
  if (ids.length === 0) return [];

  const reminders = await prisma.reminder.findMany({
    where: { row: { spaceId: { in: ids } } },
    include: { row: { select: { id: true, spaceId: true, data: true } } },
  });

  const items: ReminderItem[] = [];
  for (const r of reminders) {
    const space = spaceMap.get(r.row.spaceId);
    if (!space) continue;
    const cols = space.columns as ColumnDef[];
    const col = cols.find((c) => c.id === r.columnId);
    if (!col) continue;
    const data = (r.row.data ?? {}) as Record<string, unknown>;
    const base = data[r.columnId];
    if (typeof base !== "string" || !base) continue;
    const f = computeFire(r, base, now);
    if (!f) continue;
    const firstCol = cols[0];
    const title = firstCol ? data[firstCol.id] : null;
    items.push({
      id: r.id,
      rowId: r.row.id,
      spaceId: space.id,
      spaceName: space.name,
      spaceIcon: space.icon,
      title: title == null || title === "" ? null : String(title),
      columnName: col.name,
      offset: offsetLabel(r),
      note: r.note,
      fire: f.fire.toISOString(),
      daysUntil: f.daysUntil,
      overdue: f.overdue,
    });
  }
  return items;
}
