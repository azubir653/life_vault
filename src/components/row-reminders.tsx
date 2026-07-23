"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  api,
  type ColumnDef,
  type Reminder,
  type OffsetUnit,
  type Direction,
  type RepeatMode,
} from "@/lib/client";
import { offsetLabel } from "@/lib/reminders";

// Reminders for a single row, shown inside the Row Detail slide-over.
export function RowReminders({
  rowId,
  columns,
  readOnly = false,
}: {
  rowId: string;
  columns: ColumnDef[];
  readOnly?: boolean;
}) {
  const dateCols = columns.filter((c) => c.type === "date");
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [columnId, setColumnId] = useState(dateCols[0]?.id ?? "");
  const [offsetValue, setOffsetValue] = useState("1");
  const [offsetUnit, setOffsetUnit] = useState<OffsetUnit>("year");
  const [direction, setDirection] = useState<Direction>("after");
  const [repeat, setRepeat] = useState<RepeatMode>("none");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.listReminders(rowId).then(setReminders).catch(() => setReminders([]));
  }, [rowId]);
  useEffect(() => load(), [load]);

  const colName = (id: string) => columns.find((c) => c.id === id)?.name ?? "date";

  async function add() {
    if (!columnId) return setError("Pick a date column first");
    setBusy(true);
    setError("");
    try {
      await api.addReminder(rowId, {
        columnId,
        offsetValue: Number(offsetValue) || 0,
        offsetUnit,
        direction,
        repeat,
        note: note.trim() || undefined,
      });
      setNote("");
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await api.deleteReminder(id);
    load();
  }

  if (dateCols.length === 0)
    return (
      <p className="text-xs text-muted-foreground">
        Add a Date column to this space to set reminders.
      </p>
    );

  return (
    <div className="space-y-3">
      {reminders.length > 0 && (
        <ul className="space-y-2">
          {reminders.map((r) => (
            <li
              key={r.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2"
            >
              <div className="text-sm">
                <div className="font-medium">
                  ⏰ {offsetLabel(r)}{" "}
                  <span className="font-normal text-muted-foreground">
                    · {colName(r.columnId)}
                  </span>
                </div>
                {r.note && <div className="text-xs text-muted-foreground">{r.note}</div>}
              </div>
              {!readOnly && (
                <button
                  onClick={() => remove(r.id)}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Delete reminder"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {readOnly ? (
        reminders.length === 0 && (
          <p className="text-xs text-muted-foreground">No reminders.</p>
        )
      ) : (
      <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2">
            <Label className="text-xs">From date column</Label>
            <Select value={columnId} onValueChange={(v) => setColumnId(v ?? "")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dateCols.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Input
            type="number"
            min={0}
            value={offsetValue}
            onChange={(e) => setOffsetValue(e.target.value)}
            aria-label="Offset amount"
          />
          <Select value={offsetUnit} onValueChange={(v) => setOffsetUnit(v as OffsetUnit)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">days</SelectItem>
              <SelectItem value="month">months</SelectItem>
              <SelectItem value="year">years</SelectItem>
            </SelectContent>
          </Select>
          <Select value={direction} onValueChange={(v) => setDirection(v as Direction)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="after">after</SelectItem>
              <SelectItem value="before">before</SelectItem>
            </SelectContent>
          </Select>
          <Select value={repeat} onValueChange={(v) => setRepeat(v as RepeatMode)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">once</SelectItem>
              <SelectItem value="yearly">yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note (optional) — e.g. replace filter"
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
        <Button size="sm" onClick={add} disabled={busy} className="w-full">
          {busy ? "Adding…" : "+ Add reminder"}
        </Button>
      </div>
      )}
    </div>
  );
}
