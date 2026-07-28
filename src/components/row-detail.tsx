"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FieldInput } from "@/components/field-input";
import { RowReminders } from "@/components/row-reminders";
import { RowAttachments } from "@/components/row-attachments";
import { RowTags } from "@/components/row-tags";
import { api, type Space, type RowRec, type RowData } from "@/lib/client";

// Right-side slide-over. CSS transition per spec (Framer Motion deferred).
// Rendered always-mounted so open/close animates; `row` null = closed.
export function RowDetail({
  space,
  row,
  readOnly = false,
  onClose,
  onSaved,
}: {
  space: Space;
  row: RowRec | null;
  readOnly?: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [data, setData] = useState<RowData>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const open = row !== null;

  useEffect(() => {
    if (row) {
      setData({ ...row.data });
      setError("");
    }
  }, [row]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  async function save() {
    if (!row) return;
    setBusy(true);
    setError("");
    try {
      await api.updateRow(row.id, data);
      onSaved();
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!row) return;
    if (!confirm("Delete this row?")) return;
    await api.deleteRow(row.id);
    onSaved();
    onClose();
  }

  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/30 transition-opacity z-40 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      {/* panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-background border-l shadow-xl z-50 transition-transform duration-300 ease-out flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <div className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Editing
            </div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Row detail
            </h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
          >
            ✕
          </Button>
        </div>

        <fieldset
          disabled={readOnly}
          className="flex-1 overflow-y-auto p-4 space-y-4 border-0 disabled:opacity-100"
        >
          {space.columns.map((c) => (
            <div key={c.id} className="space-y-2">
              <Label>{c.name}</Label>
              <FieldInput
                col={c}
                value={data[c.id]}
                onChange={(v) => setData((d) => ({ ...d, [c.id]: v }))}
              />
            </div>
          ))}
          {space.columns.length === 0 && (
            <p className="text-muted-foreground text-sm">
              This space has no columns yet.
            </p>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}

          {row && (
            <div className="space-y-2 border-t border-border pt-4">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                Reminders
              </Label>
              <RowReminders rowId={row.id} columns={space.columns} readOnly={readOnly} />
            </div>
          )}

          {row && (
            <div className="space-y-2 border-t border-border pt-4">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                Attachments
              </Label>
              <RowAttachments rowId={row.id} readOnly={readOnly} />
            </div>
          )}

          {row && (
            <div className="space-y-2 border-t border-border pt-4">
              <Label className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                Tags
              </Label>
              <RowTags rowId={row.id} readOnly={readOnly} />
            </div>
          )}

          {row && (
            <button
              type="button"
              onClick={() => window.open(`/print/row/${row.id}`, "_blank")}
              className="text-xs text-muted-foreground underline hover:text-foreground"
            >
              ⤓ Export this row as PDF
            </button>
          )}
        </fieldset>

        {readOnly ? (
          <div className="p-4 border-t text-center text-sm text-muted-foreground">
            You have view-only access to this space.
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 border-t">
            <Button variant="ghost" size="sm" onClick={remove}>
              Delete row
            </Button>
            <Button onClick={save} disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
