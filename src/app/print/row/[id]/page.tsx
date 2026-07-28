import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, requireSpaceAccess } from "@/lib/guard";
import type { ColumnDef } from "@/lib/columns";
import { printCell } from "@/lib/print-cell";
import { AutoPrint } from "@/components/auto-print";

// Clean print view of a single row (detail).
export default async function RowPrint({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser().catch(() => null);
  if (!user) notFound();
  const row = await prisma.row.findUnique({ where: { id }, include: { space: true } });
  if (!row) notFound();
  try {
    await requireSpaceAccess(row.spaceId, user);
  } catch {
    notFound();
  }
  const columns = row.space.columns as ColumnDef[];
  const data = (row.data ?? {}) as Record<string, unknown>;

  return (
    <div className="mx-auto max-w-2xl bg-white p-8 text-black">
      <AutoPrint />
      <h1 className="mb-6 border-b border-gray-300 pb-3 text-2xl font-semibold">
        {row.space.icon ?? ""} {row.space.name}
      </h1>
      <dl className="space-y-3">
        {columns.map((c) => (
          <div key={c.id} className="grid grid-cols-3 gap-3">
            <dt className="text-sm font-semibold text-gray-500">{c.name}</dt>
            <dd className="col-span-2 text-sm">{printCell(c, data[c.id])}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-xs text-gray-400">
        LifeVault · exported {new Date().toLocaleDateString()}
      </p>
    </div>
  );
}
