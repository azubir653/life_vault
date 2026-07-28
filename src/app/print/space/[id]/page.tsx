import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, requireSpaceAccess } from "@/lib/guard";
import type { ColumnDef } from "@/lib/columns";
import { printCell } from "@/lib/print-cell";
import { AutoPrint } from "@/components/auto-print";

// Clean, shell-free print view of a whole space (browser "Save as PDF").
export default async function SpacePrint({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser().catch(() => null);
  if (!user) notFound();
  try {
    await requireSpaceAccess(id, user);
  } catch {
    notFound();
  }
  const space = await prisma.space.findUnique({
    where: { id },
    include: { rows: { orderBy: { createdAt: "asc" } } },
  });
  if (!space) notFound();
  const columns = space.columns as ColumnDef[];

  return (
    <div className="mx-auto max-w-4xl bg-white p-8 text-black">
      <AutoPrint />
      <div className="mb-6 flex items-baseline justify-between border-b border-gray-300 pb-3">
        <h1 className="text-2xl font-semibold">
          {space.icon ?? ""} {space.name}
        </h1>
        <span className="text-sm text-gray-500">
          {space.rows.length} item{space.rows.length === 1 ? "" : "s"}
        </span>
      </div>

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.id}
                className="border border-gray-300 bg-gray-100 px-2 py-1 text-left font-semibold"
              >
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {space.rows.map((r) => {
            const data = (r.data ?? {}) as Record<string, unknown>;
            return (
              <tr key={r.id}>
                {columns.map((c) => (
                  <td key={c.id} className="border border-gray-300 px-2 py-1 align-top">
                    {printCell(c, data[c.id])}
                  </td>
                ))}
              </tr>
            );
          })}
          {space.rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="border border-gray-300 px-2 py-4 text-center text-gray-500"
              >
                No rows.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="mt-6 text-xs text-gray-400">
        LifeVault · exported {new Date().toLocaleDateString()}
      </p>
    </div>
  );
}
