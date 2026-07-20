export default function Dashboard() {
  return (
    <div className="mx-auto max-w-4xl px-8 py-14 lv-rise">
      <p className="text-sm font-medium uppercase tracking-[0.15em] text-primary/80 mb-3">
        Your family vault
      </p>
      <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mb-4">
        Everything that matters,
        <br />
        <span className="text-primary">never forgotten.</span>
      </h1>
      <p className="text-muted-foreground text-lg max-w-prose leading-relaxed">
        Appliances, vehicles, maintenance, ideas, investments — tracked in
        flexible Spaces. Create one from the sidebar to begin.
      </p>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          { t: "Upcoming reminders", d: "Next 7 & 30 days", i: "⏰" },
          { t: "Overdue items", d: "Nothing past due", i: "⚑" },
          { t: "Recently updated", d: "Across all Spaces", i: "↻" },
        ].map((c) => (
          <div
            key={c.t}
            className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]"
          >
            <div className="text-2xl mb-3">{c.i}</div>
            <div className="font-medium">{c.t}</div>
            <div className="text-sm text-muted-foreground mt-0.5">{c.d}</div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-xs text-muted-foreground/70">
        These widgets come alive in the reminders slice.
      </p>
    </div>
  );
}
