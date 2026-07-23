import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError, type ColumnDef } from "@/lib/columns";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };
const UNITS = ["day", "month", "year"] as const;
const DIRS = ["before", "after"] as const;
const REPEATS = ["none", "yearly"] as const;

// GET /api/rows/[id]/reminders — list reminders on a row
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user);
    return prisma.reminder.findMany({ where: { rowId: id }, orderBy: { createdAt: "asc" } });
  });
}

// POST /api/rows/[id]/reminders — add a reminder
// { columnId, offsetValue, offsetUnit, direction, repeat, note? }
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    const space = await requireSpaceAccess(row.spaceId, user, { write: true });

    const body = await req.json();
    const columns = space.columns as ColumnDef[];
    const col = columns.find((c) => c.id === body?.columnId);
    if (!col || col.type !== "date")
      throw new ValidationError("reminder must target a Date column");
    const offsetValue = Number(body?.offsetValue);
    if (!Number.isInteger(offsetValue) || offsetValue < 0)
      throw new ValidationError("offset must be a non-negative whole number");
    if (!UNITS.includes(body?.offsetUnit)) throw new ValidationError("bad offset unit");
    if (!DIRS.includes(body?.direction)) throw new ValidationError("bad direction");
    if (!REPEATS.includes(body?.repeat)) throw new ValidationError("bad repeat");

    return prisma.reminder.create({
      data: {
        rowId: id,
        columnId: body.columnId,
        offsetValue,
        offsetUnit: body.offsetUnit,
        direction: body.direction,
        repeat: body.repeat,
        note: typeof body.note === "string" && body.note.trim() ? body.note.trim() : null,
      },
    });
  });
}
