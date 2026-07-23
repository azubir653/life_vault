"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ACCENTS,
  STYLES,
  THEMES,
  KEYS,
  DEFAULTS,
  readPrefs,
  applyPrefs,
  type Prefs,
} from "@/lib/theme";

export function AppearanceDialog({ trigger }: { trigger?: React.ReactElement }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);

  // hydrate from localStorage after mount (SSR has no localStorage)
  useEffect(() => setPrefs(readPrefs()), []);

  function set<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    localStorage.setItem(KEYS[key], value);
    applyPrefs(next);
  }

  const defaultTrigger = (
    <button
      aria-label="Appearance"
      title="Appearance"
      className="grid h-9 w-9 place-items-center rounded-lg border border-border text-base transition-colors hover:bg-accent"
    >
      🎨
    </button>
  );

  return (
    <Dialog>
      <DialogTrigger render={trigger ?? defaultTrigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Appearance</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Theme */}
          <section className="space-y-2">
            <Label>Theme</Label>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t}
                  onClick={() => set("theme", t)}
                  className={`rounded-lg border px-3 py-2 text-sm capitalize transition-colors ${
                    prefs.theme === t
                      ? "border-primary bg-accent text-accent-foreground font-medium"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>

          {/* Accent */}
          <section className="space-y-2">
            <Label>Accent</Label>
            <div className="flex gap-3">
              {ACCENTS.map((a) => (
                <button
                  key={a.key}
                  onClick={() => set("accent", a.key)}
                  title={a.label}
                  aria-label={a.label}
                  className={`h-9 w-9 rounded-full transition-transform hover:scale-110 ring-offset-2 ring-offset-background ${
                    prefs.accent === a.key ? "ring-2 ring-foreground" : ""
                  }`}
                  style={{ background: `oklch(0.6 0.13 ${a.hue})` }}
                />
              ))}
            </div>
          </section>

          {/* Style */}
          <section className="space-y-2">
            <Label>Style</Label>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => set("style", s.key)}
                  className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    prefs.style === s.key
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  <div className="text-sm font-medium">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{s.note}</div>
                </button>
              ))}
            </div>
          </section>

          <p className="text-xs text-muted-foreground">
            Saved in this browser. Syncs to your account once sign-in lands.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
      {children}
    </div>
  );
}
