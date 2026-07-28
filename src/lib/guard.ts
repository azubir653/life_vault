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

// True if this user manages a space (can share it, edit columns, delete it).
export function canManageSpace(
  space: { section: string; ownerId: string | null },
  user: SessionUser,
) {
  if (space.section === "personal") return space.ownerId === user.id;
  return user.role === "admin" || space.ownerId === user.id;
}

// Load a space and enforce access. Rules:
//  - personal spaces: owner only (hidden even from admins)
//  - family spaces: owner + global admin have full access; everyone else needs
//    a SpaceAccess row — editor = read+write, viewer = read only
// Returns the space; throws 404 (never leak existence) or 403.
export async function requireSpaceAccess(
  spaceId: string,
  user: SessionUser,
  opts: { write?: boolean } = {},
) {
  const space = await prisma.space.findUnique({ where: { id: spaceId } });
  if (!space) throw new HttpError(404, "space not found");

  // Personal — owner only, always full access to their own.
  if (space.section === "personal") {
    if (space.ownerId !== user.id) throw new HttpError(404, "space not found");
    return space;
  }

  // Family — owner or admin get full access (even when locked).
  if (user.role === "admin" || space.ownerId === user.id) return space;

  // Otherwise require an explicit share.
  const access = await prisma.spaceAccess.findUnique({
    where: { spaceId_userId: { spaceId, userId: user.id } },
  });
  if (!access) throw new HttpError(404, "space not found"); // hide existence
  if (opts.write) {
    if (space.locked)
      throw new HttpError(403, "the owner has locked this space for editing");
    if (access.level !== "editor")
      throw new HttpError(403, "you have view-only access to this space");
  }
  return space;
}

// Only owner/admin may manage a space's sharing/structure.
export async function requireSpaceManage(spaceId: string, user: SessionUser) {
  const space = await prisma.space.findUnique({ where: { id: spaceId } });
  if (!space) throw new HttpError(404, "space not found");
  if (space.section === "personal" && space.ownerId !== user.id)
    throw new HttpError(404, "space not found");
  if (!canManageSpace(space, user))
    throw new HttpError(403, "only the owner or an admin can manage this space");
  return space;
}

// Creating spaces requires a non-viewer global role.
export function assertCanWrite(user: SessionUser) {
  if (user.role === "viewer") throw new HttpError(403, "your role is read-only");
}

// Build the Prisma `where` that lists spaces a user may see.
export function visibleSpacesWhere(user: SessionUser) {
  const personal = { section: "personal" as const, ownerId: user.id };
  if (user.role === "admin")
    return { OR: [personal, { section: "family" as const }] };
  return {
    OR: [
      personal,
      {
        section: "family" as const,
        OR: [{ ownerId: user.id }, { access: { some: { userId: user.id } } }],
      },
    ],
  };
}
