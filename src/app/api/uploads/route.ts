import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/api";
import { ValidationError } from "@/lib/columns";
import { requireUser } from "@/lib/guard";
import { saveFile, extFor, MAX_SIZE } from "@/lib/uploads";

export const runtime = "nodejs";

// POST /api/uploads — upload an image for an image-type column. Returns { id }.
// Any signed-in user may upload; the value is only meaningful inside a space
// whose access already gates who sees the row.
export async function POST(req: Request) {
  return handle(async () => {
    await requireUser();
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ValidationError("no file provided");
    if (file.size === 0) throw new ValidationError("file is empty");
    if (file.size > MAX_SIZE) throw new ValidationError("file exceeds 10 MB");
    if (!file.type.startsWith("image/"))
      throw new ValidationError("only images are allowed");

    const storedName = randomUUID() + extFor(file.name);
    await saveFile(storedName, Buffer.from(await file.arrayBuffer()));
    const up = await prisma.upload.create({
      data: { filename: file.name, storedName, mime: file.type, size: file.size },
      select: { id: true },
    });
    return up;
  });
}
