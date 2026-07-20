import { prisma } from "@/lib/prisma";
import { parseColumns, ValidationError } from "@/lib/columns";
import { handle, isSection } from "@/lib/api";
import { requireUser, assertCanWrite } from "@/lib/guard";

// GET /api/spaces — family spaces (all signed-in users) + this user's personal spaces
export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    return prisma.space.findMany({
      where: {
        OR: [{ section: "family" }, { section: "personal", ownerId: user.id }],
      },
      orderBy: { createdAt: "asc" },
    });
  });
}

// POST /api/spaces — create a space { name, section, icon?, columns? }
export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    assertCanWrite(user);
    const body = await req.json();
    if (typeof body?.name !== "string" || !body.name.trim())
      throw new ValidationError("name is required");
    if (!isSection(body.section))
      throw new ValidationError("section must be 'personal' or 'family'");
    const columns = parseColumns(body.columns ?? []);
    return prisma.space.create({
      data: {
        name: body.name.trim(),
        section: body.section,
        ownerId: user.id,
        icon: typeof body.icon === "string" ? body.icon : null,
        columns,
      },
    });
  });
}
