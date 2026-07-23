import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { requireAdmin } from "@/lib/guard";
import { passwordValid } from "@/lib/password";

const ROLES = ["admin", "member", "viewer"] as const;
const SAFE = { id: true, email: true, name: true, role: true, createdAt: true } as const;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// GET /api/users — list all members (admin only)
export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return prisma.user.findMany({ select: SAFE, orderBy: { createdAt: "asc" } });
  });
}

// POST /api/users — create a member { email, name?, role, password } (admin only)
export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await req.json();
    const email = String(body?.email ?? "").toLowerCase().trim();
    if (!EMAIL_RE.test(email)) throw new ValidationError("valid email required");
    if (!ROLES.includes(body?.role)) throw new ValidationError("invalid role");
    if (!passwordValid(String(body?.password ?? "")))
      throw new ValidationError("password does not meet requirements");
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) throw new ValidationError("a user with this email already exists");
    const passwordHash = await bcrypt.hash(String(body.password), 12);
    return prisma.user.create({
      data: {
        email,
        name: typeof body.name === "string" && body.name.trim() ? body.name.trim() : null,
        role: body.role,
        passwordHash,
      },
      select: SAFE,
    });
  });
}
