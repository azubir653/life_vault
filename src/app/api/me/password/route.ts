import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { HttpError } from "@/lib/http";
import { requireUser } from "@/lib/guard";
import { passwordValid } from "@/lib/password";

// PATCH /api/me/password { current, next } — change your own password
export async function PATCH(req: Request) {
  return handle(async () => {
    const me = await requireUser();
    const body = await req.json();
    const current = String(body?.current ?? "");
    const next = String(body?.next ?? "");
    if (!passwordValid(next))
      throw new ValidationError("new password does not meet requirements");

    const user = await prisma.user.findUnique({ where: { id: me.id } });
    if (!user) throw new HttpError(404, "user not found");
    if (!(await bcrypt.compare(current, user.passwordHash)))
      throw new HttpError(403, "current password is wrong");

    await prisma.user.update({
      where: { id: me.id },
      data: { passwordHash: await bcrypt.hash(next, 12) },
    });
    return { ok: true };
  });
}
