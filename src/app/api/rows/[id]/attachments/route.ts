import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { HttpError } from "@/lib/http";
import { requireUser, requireSpaceAccess } from "@/lib/guard";
import { saveFile, extFor, MAX_SIZE, ALLOWED } from "@/lib/uploads";

export const runtime = "nodejs";
type Params = { params: Promise<{ id: string }> };
const SAFE = { id: true, filename: true, mime: true, size: true, createdAt: true } as const;

// GET /api/rows/[id]/attachments — list files on a row
export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user);
    return prisma.attachment.findMany({
      where: { rowId: id },
      select: SAFE,
      orderBy: { createdAt: "asc" },
    });
  });
}

// POST /api/rows/[id]/attachments — upload a file (multipart form-data, field "file")
export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  return handle(async () => {
    const user = await requireUser();
    const row = await prisma.row.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "row not found");
    await requireSpaceAccess(row.spaceId, user, { write: true });

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ValidationError("no file provided");
    if (file.size === 0) throw new ValidationError("file is empty");
    if (file.size > MAX_SIZE) throw new ValidationError("file exceeds 10 MB");
    if (!ALLOWED.has(file.type))
      throw new ValidationError("only images and PDFs are allowed");

    const storedName = randomUUID() + extFor(file.name);
    await saveFile(storedName, Buffer.from(await file.arrayBuffer()));

    return prisma.attachment.create({
      data: {
        rowId: id,
        filename: file.name,
        storedName,
        mime: file.type,
        size: file.size,
      },
      select: SAFE,
    });
  });
}
