import { prisma } from "@/lib/prisma";
import { parseColumns, ValidationError } from "@/lib/columns";
import { handle, isSection } from "@/lib/api";

// GET /api/spaces — list all spaces (both sections)
export async function GET() {
  return handle(() =>
    prisma.space.findMany({ orderBy: { createdAt: "asc" } }),
  );
}

// POST /api/spaces — create a space { name, section, icon?, columns? }
export async function POST(req: Request) {
  return handle(async () => {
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
        icon: typeof body.icon === "string" ? body.icon : null,
        columns,
      },
    });
  });
}
