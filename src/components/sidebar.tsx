"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api, type Space } from "@/lib/client";
import { NewSpaceDialog } from "@/components/new-space-dialog";

export function Sidebar() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const pathname = usePathname();

  const load = () => api.listSpaces().then(setSpaces).catch(console.error);
  useEffect(() => {
    load();
  }, []);

  const groups: { key: "personal" | "family"; label: string }[] = [
    { key: "personal", label: "Personal" },
    { key: "family", label: "Family" },
  ];

  return (
    <aside className="w-60 shrink-0 border-r bg-muted/30 flex flex-col">
      <div className="p-4 border-b">
        <Link href="/" className="font-semibold text-lg">
          🔐 LifeVault
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        <Link
          href="/"
          className={`block rounded px-3 py-2 text-sm hover:bg-accent ${
            pathname === "/" ? "bg-accent font-medium" : ""
          }`}
        >
          Dashboard
        </Link>

        {groups.map((g) => {
          const items = spaces.filter((s) => s.section === g.key);
          return (
            <div key={g.key}>
              <div className="px-3 py-1 text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                {g.label}
              </div>
              <div className="space-y-0.5">
                {items.map((s) => (
                  <Link
                    key={s.id}
                    href={`/spaces/${s.id}`}
                    className={`block rounded px-3 py-2 text-sm hover:bg-accent ${
                      pathname === `/spaces/${s.id}` ? "bg-accent font-medium" : ""
                    }`}
                  >
                    <span className="mr-2">{s.icon ?? "📄"}</span>
                    {s.name}
                  </Link>
                ))}
                {items.length === 0 && (
                  <div className="px-3 py-1 text-xs text-muted-foreground italic">
                    No spaces yet
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-2 border-t">
        <NewSpaceDialog onCreated={load} />
      </div>
    </aside>
  );
}
