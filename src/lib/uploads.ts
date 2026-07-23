import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import path from "node:path";

// Local disk storage under <cwd>/uploads (gitignored).
// ponytail: local disk now; swap saveFile/readStored for Cloudflare R2 later.
const DIR = path.join(process.cwd(), "uploads");

export const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
export const ALLOWED = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

export function extFor(filename: string): string {
  const e = path.extname(filename).toLowerCase();
  return /^\.[a-z0-9]{1,8}$/.test(e) ? e : "";
}

export async function saveFile(storedName: string, buf: Buffer): Promise<void> {
  await mkdir(DIR, { recursive: true });
  await writeFile(path.join(DIR, storedName), buf);
}

export async function readStored(storedName: string): Promise<Buffer> {
  return readFile(path.join(DIR, storedName));
}

export async function removeStored(storedName: string): Promise<void> {
  try {
    await unlink(path.join(DIR, storedName));
  } catch {
    // already gone — fine
  }
}
