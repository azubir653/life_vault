import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/http";

export type SessionUser = { id: string; role: string; email?: string | null };

// Require an authenticated user (any role). 401 otherwise.
export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) throw new HttpError(401, "not signed in");
  return { id: session.user.id, role: session.user.role, email: session.user.email };
}

// Require the admin (super-admin) role. 403 otherwise.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new HttpError(403, "admins only");
  return user;
}

// Load a space and enforce access. Rules:
//  - personal spaces are visible ONLY to their owner (even admins can't see them)
//  - family spaces are readable by any signed-in user
//  - writes are blocked for viewers (read-only role)
// Returns the space; throws 404 (never leak existence) or 403.
export async function requireSpaceAccess(
  spaceId: string,
  user: SessionUser,
  opts: { write?: boolean } = {},
) {
  const space = await prisma.space.findUnique({ where: { id: spaceId } });
  if (!space) throw new HttpError(404, "space not found");
  if (space.section === "personal" && space.ownerId !== user.id)
    throw new HttpError(404, "space not found"); // hide, don't reveal
  if (opts.write && user.role === "viewer")
    throw new HttpError(403, "your role is read-only");
  return space;
}

// Creating spaces / general writes require a non-viewer role.
export function assertCanWrite(user: SessionUser) {
  if (user.role === "viewer") throw new HttpError(403, "your role is read-only");
}
