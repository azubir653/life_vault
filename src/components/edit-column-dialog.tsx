"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, type Space, type ColumnDef } from "@/lib/client";

// Rename / edit-options / reorder / delete a single column.
// All ops reshape the columns array and PATCH the space.
export function EditColumnDialog({
  space,
  index,
  onDone,
}: {
  space: Space;
  index: number;
  onDone: () => void;
}) {
  const col = space.columns[index];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(col.name);
  const [options, setOptions] = useState((col.options ?? []).join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function commit(columns: ColumnDef[]) {
    setBusy(true);
    setError("");
    try {
      await api.updateSpace(space.id, { columns });
      setOpen(false);
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function save() {
    const next = space.columns.map((c, i) =>
      i === index
        ? {
            ...c,
            name: name.trim(),
            ...(c.type === "dropdown"
              ? { options: options.split(",").map((o) => o.trim()).filter(Boolean) }
              : {}),
          }
        : c,
    );
    commit(next);
  }

  function move(dir: -1 | 1) {
    const to = index + dir;
    if (to < 0 || to >= space.columns.length) return;
    const next = [...space.columns];
    [next[index], next[to]] = [next[to], next[index]];
    commit(next);
  }

  function remove() {
    if (!confirm(`Delete column "${col.name}"? Existing values in it are hidden.`))
      return;
    // ponytail: leaves orphaned values in Row.data JSON — harmless (hidden,
    // overwritten on next row edit). Strip-all-rows only if it ever matters.
    commit(space.columns.filter((_, i) => i !== index));
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            className="ml-1 rounded px-1 text-muted-foreground/60 opacity-0 transition-opacity hover:text-foreground group-hover/head:opacity-100"
            aria-label={`Edit column ${col.name}`}
          >
            ⋯
          </button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Edit column</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ec-name">Name</Label>
            <Input
              id="ec-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="text-xs text-muted-foreground">
            Type: <span className="font-medium capitalize">{col.type}</span>{" "}
            (type can’t change after creation)
          </div>
          {col.type === "dropdown" && (
            <div className="space-y-2">
              <Label htmlFor="ec-opts">Options (comma-separated)</Label>
              <Input
                id="ec-opts"
                value={options}
                onChange={(e) => setOptions(e.target.value)}
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => move(-1)}
              disabled={busy || index === 0}
            >
              ← Move left
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => move(1)}
              disabled={busy || index === space.columns.length - 1}
            >
              Move right →
            </Button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter className="justify-between sm:justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive"
            onClick={remove}
            disabled={busy}
          >
            Delete column
          </Button>
          <Button onClick={save} disabled={busy || !name.trim()}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
