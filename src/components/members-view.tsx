"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { api, type Member } from "@/lib/client";
import { MemberDialog } from "@/components/member-dialog";

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-primary/15 text-primary",
  member: "bg-secondary text-secondary-foreground",
  viewer: "bg-muted text-muted-foreground",
};

export function MembersView({ selfId }: { selfId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.listUsers().then(setMembers).catch((e) => setError((e as Error).message));
  }, []);
  useEffect(() => load(), [load]);

  async function remove(m: Member) {
    if (!confirm(`Remove ${m.name ?? m.email}? This deletes their account.`)) return;
    try {
      await api.deleteUser(m.id);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-8 py-10 lv-rise">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.15em] text-primary/80">
            Super admin
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Family members
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create logins and assign roles. No one can self-register.
          </p>
        </div>
        <MemberDialog mode="create" onDone={load} />
      </div>

      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              {["Member", "Email", "Role", ""].map((h, i) => (
                <TableHead
                  key={i}
                  className="h-11 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                >
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.id} className="border-border">
                <TableCell className="py-3 font-medium">
                  {m.name ?? "—"}
                  {m.id === selfId && (
                    <span className="ml-2 text-xs text-muted-foreground">(you)</span>
                  )}
                </TableCell>
                <TableCell className="py-3 text-muted-foreground">{m.email}</TableCell>
                <TableCell className="py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      ROLE_BADGE[m.role]
                    }`}
                  >
                    {m.role}
                  </span>
                </TableCell>
                <TableCell className="py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <MemberDialog mode="edit" member={m} selfId={selfId} onDone={load} />
                    {m.id !== selfId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => remove(m)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
