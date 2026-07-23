import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { requireUser, requireSpaceManage } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };
const LEVELS = ["viewer", "editor"] as const;

// GET /api/spaces/[id]/access — current shares + candidate users (owner/admin only)
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const space = await requireSpaceManage(id, user);
    if (space.section === "personal")
      throw new ValidationError("personal spaces can’t be shared");

    const [rows, users] = await Promise.all([
      prisma.spaceAccess.findMany({ where: { spaceId: id } }),
      prisma.user.findMany({ select: { id: true, email: true, name: true, role: true } }),
    ]);
    const levelBy = new Map(rows.map((r) => [r.userId, r.level]));
    return {
      members: users
        .filter((u) => levelBy.has(u.id))
        .map((u) => ({ ...u, level: levelBy.get(u.id) })),
      candidates: users.filter(
        (u) => u.id !== space.ownerId && u.role !== "admin" && !levelBy.has(u.id),
      ),
    };
  });
}

// POST /api/spaces/[id]/access — grant/update a share { userId, level }
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const space = await requireSpaceManage(id, user);
    if (space.section === "personal")
      throw new ValidationError("personal spaces can’t be shared");

    const body = await req.json();
    const userId = String(body?.userId ?? "");
    if (!LEVELS.includes(body?.level)) throw new ValidationError("invalid access level");
    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new ValidationError("user not found");
    if (target.id === space.ownerId)
      throw new ValidationError("the owner already has full access");

    return prisma.spaceAccess.upsert({
      where: { spaceId_userId: { spaceId: id, userId } },
      update: { level: body.level },
      create: { spaceId: id, userId, level: body.level },
    });
  });
}
