import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { HttpError } from "@/lib/http";
import { requireAdmin } from "@/lib/guard";
import { passwordValid } from "@/lib/password";

type Params = { params: Promise<{ id: string }> };
const ROLES = ["admin", "member", "viewer"] as const;
const SAFE = { id: true, email: true, name: true, role: true, createdAt: true } as const;

// PATCH /api/users/[id] — update name / role / password (admin only)
export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const admin = await requireAdmin();
    const body = await req.json();
    const data: {
      name?: string | null;
      role?: (typeof ROLES)[number];
      passwordHash?: string;
    } = {};

    if (body.name !== undefined)
      data.name = typeof body.name === "string" && body.name.trim() ? body.name.trim() : null;

    if (body.role !== undefined) {
      if (!ROLES.includes(body.role)) throw new ValidationError("invalid role");
      // Don't let an admin demote themselves — avoids locking out the last admin.
      if (id === admin.id && body.role !== "admin")
        throw new HttpError(403, "you can’t change your own role");
      data.role = body.role;
    }

    if (body.password !== undefined && body.password !== "") {
      if (!passwordValid(String(body.password)))
        throw new ValidationError("password does not meet requirements");
      data.passwordHash = await bcrypt.hash(String(body.password), 12);
    }

    return prisma.user.update({ where: { id }, data, select: SAFE });
  });
}

// DELETE /api/users/[id] — remove a member (admin only, not self)
export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const admin = await requireAdmin();
    if (id === admin.id) throw new HttpError(403, "you can’t delete your own account");
    await prisma.user.delete({ where: { id } });
    return { ok: true };
  });
}
