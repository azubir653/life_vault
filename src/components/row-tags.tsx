"use client";

import { useCallback, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { api, type Tag } from "@/lib/client";

// Tag chips on a row + an add box with autocomplete from existing tags.
export function RowTags({ rowId, readOnly = false }: { rowId: string; readOnly?: boolean }) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [all, setAll] = useState<string[]>([]);
  const [input, setInput] = useState("");

  const load = useCallback(() => {
    api.listRowTags(rowId).then(setTags).catch(() => setTags([]));
  }, [rowId]);
  useEffect(() => {
    load();
    if (!readOnly) api.listTags().then((t) => setAll(t.map((x) => x.name))).catch(() => {});
  }, [load, readOnly]);

  async function add() {
    const name = input.trim();
    if (!name) return;
    setInput("");
    await api.addRowTag(rowId, name);
    load();
  }
  async function remove(tagId: string) {
    await api.removeRowTag(rowId, tagId);
    load();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <span
            key={t.id}
            className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground"
          >
            #{t.name}
            {!readOnly && (
              <button
                onClick={() => remove(t.id)}
                aria-label={`Remove ${t.name}`}
                className="text-accent-foreground/60 hover:text-destructive"
              >
                ✕
              </button>
            )}
          </span>
        ))}
        {tags.length === 0 && (
          <span className="text-xs text-muted-foreground">No tags.</span>
        )}
      </div>

      {!readOnly && (
        <>
          <Input
            list="lv-all-tags"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
            placeholder="Add tag + Enter"
            className="h-8 text-sm"
          />
          <datalist id="lv-all-tags">
            {all.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </>
      )}
    </div>
  );
}
