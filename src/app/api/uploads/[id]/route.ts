import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/guard";
import { readStored } from "@/lib/uploads";

export const runtime = "nodejs";
type Params = { params: Promise<{ id: string }> };

// GET /api/uploads/[id] — serve an image (any signed-in user).
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const user = await requireUser().catch(() => null);
  if (!user) return new Response("unauthorized", { status: 401 });

  const up = await prisma.upload.findUnique({ where: { id } });
  if (!up) return new Response("not found", { status: 404 });
  const buf = await readStored(up.storedName);
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": up.mime,
      "Cache-Control": "private, max-age=86400",
    },
  });
}
