"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type TagCount, type TaggedRow } from "@/lib/client";

export default function TagsPage() {
  const [tags, setTags] = useState<TagCount[]>([]);
  const [q, setQ] = useState("");
  const [active, setActive] = useState<TagCount | null>(null);
  const [rows, setRows] = useState<TaggedRow[]>([]);

  useEffect(() => {
    api.listTags().then(setTags).catch(console.error);
  }, []);

  function open(t: TagCount) {
    setActive(t);
    setRows([]);
    api.tagRows(t.id).then(setRows).catch(console.error);
  }

  const shown = tags.filter((t) => t.name.includes(q.trim().toLowerCase()));

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-8 py-8 sm:py-10 lv-rise">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Tags</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Labels across every space you can see. Pick one to find what carries it.
      </p>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search tags…"
        className="mt-5 w-full max-w-xs rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {shown.map((t) => (
          <button
            key={t.id}
            onClick={() => open(t)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm transition-colors ${
              active?.id === t.id
                ? "bg-primary text-primary-foreground"
                : "bg-accent text-accent-foreground hover:bg-accent/70"
            }`}
          >
            #{t.name}
            <span className="opacity-70">{t.count}</span>
          </button>
        ))}
        {shown.length === 0 && (
          <p className="text-sm text-muted-foreground">No tags yet.</p>
        )}
      </div>

      {active && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            #{active.name} · {rows.length} item{rows.length === 1 ? "" : "s"}
          </h2>
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
            {rows.map((r) => (
              <Link
                key={r.rowId}
                href={`/spaces/${r.spaceId}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
              >
                <span className="text-lg">{r.spaceIcon ?? "📄"}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {r.title ?? "Untitled item"}
                  </div>
                  <div className="text-xs text-muted-foreground">{r.spaceName}</div>
                </div>
              </Link>
            ))}
            {rows.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                Nothing here.
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
