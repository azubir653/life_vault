"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { api, type Space, type RowRec } from "@/lib/client";
import { formatCell } from "@/components/field-input";
import { AddColumnDialog } from "@/components/add-column-dialog";
import { RowDetail } from "@/components/row-detail";

export function SpaceView({ id }: { id: string }) {
  const [space, setSpace] = useState<Space | null>(null);
  const [rows, setRows] = useState<RowRec[]>([]);
  const [selected, setSelected] = useState<RowRec | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  const load = useCallback(async () => {
    try {
      const s = await api.getSpace(id);
      setSpace(s);
      setRows(s.rows);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function addRow() {
    const row = await api.addRow(id, {});
    await load();
    setSelected(row);
  }

  async function deleteSpace() {
    if (!confirm(`Delete space "${space?.name}" and all its rows?`)) return;
    await api.deleteSpace(id);
    router.push("/");
    router.refresh();
  }

  if (error) return <div className="p-8 text-destructive">{error}</div>;
  if (!space) return <div className="p-8 text-muted-foreground">Loading…</div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">
          <span className="mr-2">{space.icon ?? "📄"}</span>
          {space.name}
        </h1>
        <Button variant="ghost" size="sm" onClick={deleteSpace}>
          Delete space
        </Button>
      </div>

      <div className="flex gap-2 mb-4">
        <Button size="sm" onClick={addRow} disabled={space.columns.length === 0}>
          + Add row
        </Button>
        <AddColumnDialog space={space} onDone={load} />
      </div>

      {space.columns.length === 0 ? (
        <p className="text-muted-foreground">
          No columns yet. Add a column to start building this space.
        </p>
      ) : (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {space.columns.map((c) => (
                  <TableHead key={c.id}>{c.name}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow
                  key={r.id}
                  className="cursor-pointer"
                  onClick={() => setSelected(r)}
                >
                  {space.columns.map((c) => (
                    <TableCell key={c.id}>{formatCell(c, r.data[c.id])}</TableCell>
                  ))}
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={space.columns.length}
                    className="text-muted-foreground text-center py-6"
                  >
                    No rows yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <RowDetail
        space={space}
        row={selected}
        onClose={() => setSelected(null)}
        onSaved={load}
      />
    </div>
  );
}
