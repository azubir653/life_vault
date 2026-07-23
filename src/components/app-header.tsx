"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import { AppearanceDialog } from "@/components/appearance-dialog";

// Slim top bar on every app page. Quick theme toggle + full appearance picker,
// reachable everywhere.
export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-end gap-2 border-b border-border bg-background/80 px-6 backdrop-blur">
      <ThemeToggle />
      <AppearanceDialog />
    </header>
  );
}
