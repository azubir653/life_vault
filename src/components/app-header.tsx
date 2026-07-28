"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppearanceDialog } from "@/components/appearance-dialog";
import { NotificationBell } from "@/components/notification-bell";

// Slim top bar on every app page. Hamburger (mobile) + brand + theme controls.
export function AppHeader({ onMenu }: { onMenu?: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onMenu}
        aria-label="Open menu"
        className="grid h-9 w-9 place-items-center rounded-lg border border-border text-lg md:hidden"
      >
        ☰
      </button>
      <Link href="/" className="flex items-center gap-2 md:hidden">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">
          ✦
        </span>
        <span className="font-display text-lg font-semibold">LifeVault</span>
      </Link>

      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
        <ThemeToggle />
        <AppearanceDialog />
      </div>
    </header>
  );
}
