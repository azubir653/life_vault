"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PasswordFields } from "@/components/password-fields";
import { api, type Member, type Role } from "@/lib/client";

const ROLES: { value: Role; label: string; note: string }[] = [
  { value: "admin", label: "Admin", note: "Full control, manages members" },
  { value: "member", label: "Member", note: "Add & edit family data" },
  { value: "viewer", label: "Viewer", note: "Read-only" },
];

export function MemberDialog({
  mode,
  member,
  selfId,
  onDone,
}: {
  mode: "create" | "edit";
  member?: Member;
  selfId?: string;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [role, setRole] = useState<Role>(member?.role ?? "member");
  const [password, setPassword] = useState("");
  const [pwValid, setPwValid] = useState(mode === "edit"); // edit: blank = keep
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isSelf = mode === "edit" && member?.id === selfId;
  const canSubmit =
    pwValid && (mode === "edit" || (email.trim() && name.trim() !== undefined));

  async function submit() {
    setBusy(true);
    setError("");
    try {
      if (mode === "create") {
        await api.createUser({ email: email.trim(), name: name.trim(), role, password });
      } else if (member) {
        await api.updateUser(member.id, {
          name: name.trim(),
          role,
          ...(password ? { password } : {}),
        });
      }
      setOpen(false);
      setPassword("");
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          mode === "create" ? (
            <Button size="sm">+ Add member</Button>
          ) : (
            <Button variant="ghost" size="sm">
              Edit
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {mode === "create" ? "Add member" : `Edit ${member?.name ?? member?.email}`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="m-name">Name</Label>
            <Input
              id="m-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ammar"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="m-email">Email</Label>
            <Input
              id="m-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ammar@family.com"
              disabled={mode === "edit"}
            />
            {mode === "edit" && (
              <p className="text-xs text-muted-foreground">Email can’t be changed.</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Role</Label>
            <Select
              value={role}
              onValueChange={(v) => setRole(v as Role)}
              disabled={isSelf}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label} — <span className="text-muted-foreground">{r.note}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isSelf && (
              <p className="text-xs text-muted-foreground">
                You can’t change your own role.
              </p>
            )}
          </div>

          <PasswordFields
            value={password}
            onChange={setPassword}
            onValidityChange={setPwValid}
            optional={mode === "edit"}
            label={mode === "edit" ? "New password" : "Password"}
          />
          {mode === "edit" && (
            <p className="-mt-1 text-xs text-muted-foreground">
              Leave blank to keep the current password.
            </p>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button onClick={submit} disabled={busy || !canSubmit}>
            {busy ? "Saving…" : mode === "create" ? "Create member" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
