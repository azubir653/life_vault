import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { requireUser, requireSpaceManage } from "@/lib/guard";

type Params = { params: Promise<{ id: string; userId: string }> };

// DELETE /api/spaces/[id]/access/[userId] — revoke a share (owner/admin only)
export async function DELETE(_req: Request, { params }: Params) {
  const { id, userId } = await params;
  return handle(async () => {
    const user = await requireUser();
    await requireSpaceManage(id, user);
    await prisma.spaceAccess.deleteMany({ where: { spaceId: id, userId } });
    return { ok: true };
  });
}
