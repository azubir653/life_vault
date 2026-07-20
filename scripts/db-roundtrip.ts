// Integration check: create space → add column → add row → read back.
// Asserts the JSON round-trips through MariaDB. Cleans up after itself.
// Run: npx tsx scripts/db-roundtrip.ts   (needs XAMPP MySQL running)
import "dotenv/config";
import assert from "node:assert/strict";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter });

async function main() {
  const columns = [
    { id: "title", name: "Item", type: "text" },
    { id: "cost", name: "Cost", type: "currency" },
    { id: "status", name: "Status", type: "dropdown", options: ["own", "want"] },
  ];

  const space = await prisma.space.create({
    data: { name: "Test Space", section: "family", columns },
  });

  const row = await prisma.row.create({
    data: { spaceId: space.id, data: { title: "Fridge", cost: 899.5, status: "own" } },
  });

  const read = await prisma.space.findUnique({
    where: { id: space.id },
    include: { rows: true },
  });

  assert.ok(read, "space read back");
  assert.equal((read!.columns as { name: string }[])[0].name, "Item");
  assert.equal(read!.rows.length, 1);
  assert.deepEqual(read!.rows[0].data, { title: "Fridge", cost: 899.5, status: "own" });

  // cleanup (row cascades)
  await prisma.space.delete({ where: { id: space.id } });
  const gone = await prisma.row.findUnique({ where: { id: row.id } });
  assert.equal(gone, null, "row cascade-deleted with space");

  console.log("✓ db round-trip passed (space→column→row→read→cascade)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
