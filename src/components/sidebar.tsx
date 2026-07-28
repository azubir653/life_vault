"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { api, type Space, type Me } from "@/lib/client";
import { NewSpaceDialog } from "@/components/new-space-dialog";
import { readLabels } from "@/lib/labels";

export function Sidebar() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [me, setMe] = useState<Me | null>(null);
  const [labels, setLabels] = useState(readLabels());
  const pathname = usePathname();

  const load = () => api.listSpaces().then(setSpaces).catch(console.error);
  useEffect(() => {
    load();
    setLabels(readLabels());
    api.me().then(setMe).catch(() => setMe(null));
  }, []);

  const groups: { key: "personal" | "family"; label: string }[] = [
    { key: "personal", label: labels.personal },
    { key: "family", label: labels.family },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col">
      {/* brand */}
      <div className="px-5 pt-6 pb-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="grid place-items-center h-9 w-9 rounded-xl bg-primary text-primary-foreground text-lg shadow-[var(--shadow-soft)] transition-transform group-hover:-rotate-6">
            ✦
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-tight">
              LifeVault
            </span>
            <span className="text-[11px] text-muted-foreground mt-1">
              family life, remembered
            </span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-6">
        <NavLink href="/" active={pathname === "/"} icon="◱">
          Dashboard
        </NavLink>
        <NavLink href="/notifications" active={pathname === "/notifications"} icon="🔔">
          Notifications
        </NavLink>
        <NavLink href="/tags" active={pathname === "/tags"} icon="#">
          Tags
        </NavLink>
        {me?.role === "admin" && (
          <NavLink href="/members" active={pathname === "/members"} icon="👥">
            Members
          </NavLink>
        )}
        <NavLink href="/settings" active={pathname === "/settings"} icon="⚙">
          Settings
        </NavLink>

        {groups.map((g) => {
          const items = spaces.filter((s) => s.section === g.key);
          return (
            <div key={g.key} className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold uppercase text-muted-foreground/80 tracking-[0.12em]">
                {g.label}
              </div>
              {items.map((s) => (
                <NavLink
                  key={s.id}
                  href={`/spaces/${s.id}`}
                  active={pathname === `/spaces/${s.id}`}
                  icon={s.icon ?? "📄"}
                >
                  {s.name}
                </NavLink>
              ))}
              {items.length === 0 && (
                <div className="px-3 py-1.5 text-xs text-muted-foreground/70 italic">
                  Nothing here yet
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border space-y-2">
        {me && me.role !== "viewer" && <NewSpaceDialog onCreated={load} />}

        {me && (
          <div className="flex items-center gap-2 px-1">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sidebar-accent text-sm font-medium text-sidebar-accent-foreground uppercase">
              {(me.name ?? me.email ?? "?").charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">
                {me.name ?? me.email}
              </div>
              <div className="text-[11px] capitalize text-muted-foreground">
                {me.role}
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Sign out"
              className="rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent/50 hover:text-foreground"
            >
              ⏻
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

function NavLink({
  href,
  active,
  icon,
  children,
}: {
  href: string;
  active: boolean;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
      }`}
    >
      <span className="w-5 text-center text-[13px] opacity-90">{icon}</span>
      <span className="truncate">{children}</span>
    </Link>
  );
}
