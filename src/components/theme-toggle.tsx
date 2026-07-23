"use client";

import { useEffect, useState } from "react";
import { effectiveDark, setTheme } from "@/lib/theme";

// Quick light/dark toggle for the header. Full picker (accent/style/system)
// stays in the Appearance dialog.
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDark(effectiveDark());
    setMounted(true);
  }, []);

  function toggle() {
    const next = !dark;
    setTheme(next ? "dark" : "light");
    setDark(next);
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="grid h-9 w-9 place-items-center rounded-lg border border-border text-base transition-colors hover:bg-accent"
    >
      {/* avoid hydration mismatch: render neutral until mounted */}
      {mounted ? (dark ? "☀️" : "🌙") : "◐"}
    </button>
  );
}
