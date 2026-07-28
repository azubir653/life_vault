"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type DashboardData, type ReminderItem } from "@/lib/client";

type SpaceSummary = DashboardData["spaces"][number];

function SpaceCard({ s }: { s: SpaceSummary }) {
  return (
    <Link
      href={`/spaces/${s.id}`}
      className="group rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition-colors hover:border-primary/40"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-xl">
          {s.icon ?? "📄"}
        </span>
        <span className="text-xs capitalize text-muted-foreground">
          {s.pinned ? "📌 " : ""}
          {s.section}
        </span>
      </div>
      <div className="font-medium group-hover:text-primary">{s.name}</div>
      <div className="mt-0.5 text-sm text-muted-foreground">
        {s.rowCount} item{s.rowCount === 1 ? "" : "s"} ·{" "}
        {new Date(s.updatedAt).toLocaleDateString()}
      </div>
    </Link>
  );
}

function whenLabel(r: ReminderItem): string {
  if (r.daysUntil === 0) return "today";
  if (r.daysUntil < 0) return `${-r.daysUntil}d ago`;
  if (r.daysUntil === 1) return "tomorrow";
  return `in ${r.daysUntil}d`;
}

function ReminderRow({ r, tone }: { r: ReminderItem; tone: "overdue" | "upcoming" }) {
  return (
    <Link
      href={`/spaces/${r.spaceId}`}
      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
    >
      <span className="text-lg">{r.spaceIcon ?? "⏰"}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">
          {r.title ?? "Untitled item"}
          {r.note && <span className="font-normal text-muted-foreground"> — {r.note}</span>}
        </div>
        <div className="text-xs text-muted-foreground">
          {r.spaceName} · {r.offset} · {r.columnName}
        </div>
      </div>
      <span
        className={`shrink-0 text-xs font-medium ${
          tone === "overdue" ? "text-destructive" : "text-primary"
        }`}
      >
        {whenLabel(r)}
      </span>
    </Link>
  );
}

// relative time, no dependency
function ago(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.dashboard().then(setData).catch(console.error);
  }, []);

  const totalRows = data?.spaces.reduce((n, s) => n + s.rowCount, 0) ?? 0;
  const pinned = data?.spaces.filter((s) => s.pinned) ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-8 py-10 sm:py-12 lv-rise">
      <p className="mb-3 text-sm font-medium uppercase tracking-[0.15em] text-primary/80">
        Your family vault
      </p>
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        Everything that matters,
        <br />
        <span className="text-primary">never forgotten.</span>
      </h1>
      {data && (
        <p className="mt-3 text-muted-foreground">
          {data.spaces.length} space{data.spaces.length === 1 ? "" : "s"} ·{" "}
          {totalRows} item{totalRows === 1 ? "" : "s"} tracked.
        </p>
      )}

      {/* Overdue */}
      {data && data.overdue.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-destructive">
            Overdue
          </h2>
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-destructive/40 bg-card shadow-[var(--shadow-soft)]">
            {data.overdue.map((r) => (
              <ReminderRow key={r.id} r={r} tone="overdue" />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming */}
      {data && data.upcoming.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Upcoming · next 30 days
          </h2>
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
            {data.upcoming.map((r) => (
              <ReminderRow key={r.id} r={r} tone="upcoming" />
            ))}
          </div>
        </section>
      )}

      {/* Pinned cards — curated by owners/admins, shown to everyone with access */}
      {pinned.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            📌 Pinned
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pinned.map((s) => (
              <SpaceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      {/* All spaces */}
      <section className="mt-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {pinned.length > 0 ? "All spaces" : "Spaces"}
        </h2>
        {data && data.spaces.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-8 py-12 text-center text-muted-foreground">
            No spaces yet. Create one from the sidebar.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.spaces ?? []).map((s) => (
              <SpaceCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </section>

      {/* Recently updated */}
      {data && data.recent.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Recently updated
          </h2>
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
            {data.recent.map((r) => (
              <Link
                key={r.id}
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
                <span className="shrink-0 text-xs text-muted-foreground">
                  {ago(r.updatedAt)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-10 text-xs text-muted-foreground/70">
        Reminders & overdue items arrive in the reminders slice.
      </p>
    </div>
  );
}
