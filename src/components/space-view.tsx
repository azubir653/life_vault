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
import { EditColumnDialog } from "@/components/edit-column-dialog";
import { ShareDialog } from "@/components/share-dialog";
import { EmojiPicker } from "@/components/emoji-picker";
import { RowDetail } from "@/components/row-detail";
import { SpaceCharts } from "@/components/space-charts";

export function SpaceView({ id }: { id: string }) {
  const [space, setSpace] = useState<Space | null>(null);
  const [rows, setRows] = useState<RowRec[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [selected, setSelected] = useState<RowRec | null>(null);
  const [tab, setTab] = useState<"table" | "charts">("table");
  const [error, setError] = useState("");
  const router = useRouter();

  const load = useCallback(async () => {
    try {
      const s = await api.getSpace(id);
      setSpace(s);
      setRows(s.rows);
      setCanManage(s.canManage);
      setCanWrite(s.canWrite);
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

  async function resetColumn(columnId: string, name: string) {
    if (!confirm(`Uncheck "${name}" for every row? (e.g. start a fresh trip)`)) return;
    await api.resetColumn(id, columnId);
    load();
  }

  async function deleteSpace() {
    if (!confirm(`Delete space "${space?.name}" and all its rows?`)) return;
    await api.deleteSpace(id);
    router.push("/");
    router.refresh();
  }

  if (error)
    return <div className="p-8 text-destructive">{error}</div>;
  if (!space)
    return <div className="p-8 text-muted-foreground animate-pulse">Loading…</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8 py-8 sm:py-10 lv-rise">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-8">
        <div className="flex items-center gap-4">
          {canManage ? (
            <div className="[&_button]:h-14 [&_button]:w-14 [&_button]:rounded-2xl [&_button]:text-2xl [&_button]:bg-accent [&_button]:shadow-[var(--shadow-soft)]">
              <EmojiPicker
                value={space.icon ?? ""}
                onChange={async (icon) => {
                  await api.updateSpace(id, { icon });
                  load();
                }}
              />
            </div>
          ) : (
            <span className="grid place-items-center h-14 w-14 rounded-2xl bg-accent text-2xl shadow-[var(--shadow-soft)]">
              {space.icon ?? "📄"}
            </span>
          )}
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">
              {space.name}
            </h1>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground capitalize">
              {space.section === "personal" ? "Personal · private" : "Family · shared"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canManage && (
            <Button
              size="sm"
              variant={space.pinned ? "default" : "outline"}
              onClick={async () => {
                await api.updateSpace(id, { pinned: !space.pinned });
                load();
              }}
              title={space.pinned ? "Unpin from dashboard" : "Pin to dashboard"}
            >
              {space.pinned ? "📌 Pinned" : "📌 Pin to dashboard"}
            </Button>
          )}
          {space.section === "family" && canManage && (
            <Button
              size="sm"
              variant={space.locked ? "default" : "outline"}
              onClick={async () => {
                await api.updateSpace(id, { locked: !space.locked });
                load();
              }}
              title={
                space.locked
                  ? "Unlock — let editors edit again"
                  : "Lock edits — make view-only for shared members"
              }
            >
              {space.locked ? "🔒 Locked" : "🔓 Lock edits"}
            </Button>
          )}
          {space.section === "family" && canManage && <ShareDialog spaceId={id} />}
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(`/print/space/${id}`, "_blank")}
            title="Export as PDF"
          >
            ⤓ PDF
          </Button>
          {!canWrite && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              {space.locked ? "🔒 Locked by owner" : "View only"}
            </span>
          )}
          {canManage && (
            <Button
              variant="ghost"
              size="sm"
              onClick={deleteSpace}
              className="text-muted-foreground hover:text-destructive"
            >
              Delete space
            </Button>
          )}
        </div>
      </div>

      {(() => {
        const canChart =
          space.columns.some((c) => c.type === "date") &&
          space.columns.some((c) => ["number", "currency", "rating"].includes(c.type));
        if (!canChart) return null;
        return (
          <div className="mb-5 inline-flex rounded-lg border border-border bg-card p-0.5 text-sm">
            {(["table", "charts"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1.5 capitalize transition-colors ${
                  tab === t
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "charts" ? "📊 Charts" : "Table"}
              </button>
            ))}
          </div>
        );
      })()}

      {tab === "table" && canWrite && (
        <div className="flex flex-wrap gap-2 mb-5">
          <Button size="sm" onClick={addRow} disabled={space.columns.length === 0}>
            + Add row
          </Button>
          {canManage && <AddColumnDialog space={space} onDone={load} />}
          {space.columns
            .filter((c) => c.type === "yesno")
            .map((c) => (
              <Button
                key={c.id}
                size="sm"
                variant="outline"
                onClick={() => resetColumn(c.id, c.name)}
                title={`Uncheck ${c.name} for all rows`}
              >
                ↺ Reset {c.name}
              </Button>
            ))}
        </div>
      )}

      {tab === "charts" ? (
        <SpaceCharts columns={space.columns} rows={rows} />
      ) : space.columns.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-8 py-16 text-center">
          <div className="text-3xl mb-3">🧱</div>
          <p className="font-medium">No columns yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Add a column to start shaping this space.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto shadow-[var(--shadow-soft)]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                {space.columns.map((c, i) => (
                  <TableHead
                    key={c.id}
                    className="group/head text-[11px] uppercase tracking-[0.08em] text-muted-foreground font-semibold h-11"
                  >
                    <span className="inline-flex items-center">
                      {c.name}
                      {canManage && (
                        <EditColumnDialog space={space} index={i} onDone={load} />
                      )}
                    </span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow
                  key={r.id}
                  className="cursor-pointer border-border transition-colors hover:bg-accent/40"
                  onClick={() => setSelected(r)}
                >
                  {space.columns.map((c, i) => (
                    <TableCell
                      key={c.id}
                      className={i === 0 ? "font-medium py-3" : "py-3"}
                    >
                      {formatCell(c, r.data[c.id])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={space.columns.length}
                    className="text-muted-foreground text-center py-10"
                  >
                    No rows yet — hit{" "}
                    <span className="font-medium text-foreground">+ Add row</span>.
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
        readOnly={!canWrite}
        onClose={() => setSelected(null)}
        onSaved={load}
      />
    </div>
  );
}
