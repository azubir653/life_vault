"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { api, type Section } from "@/lib/client";
import { EmojiPicker } from "@/components/emoji-picker";
import { TEMPLATES } from "@/lib/templates";

export function NewSpaceDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [section, setSection] = useState<Section>("family");
  const [tpl, setTpl] = useState("blank");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit() {
    if (!name.trim()) return setError("Name is required");
    setBusy(true);
    setError("");
    try {
      const template = TEMPLATES.find((t) => t.key === tpl);
      const space = await api.createSpace({
        name: name.trim(),
        section,
        icon: icon.trim() || undefined,
        columns: template?.columns.length ? template.columns : undefined,
      });
      setName("");
      setIcon("");
      setOpen(false);
      onCreated();
      router.push(`/spaces/${space.id}`);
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
          <Button className="w-full" variant="secondary">
            + New Space
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Space</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Start from</Label>
            <Select
              value={tpl}
              onValueChange={(v) => {
                const key = v ?? "blank";
                setTpl(key);
                const t = TEMPLATES.find((x) => x.key === key);
                if (t && key !== "blank") {
                  if (!name.trim()) setName(t.name);
                  if (!icon.trim()) setIcon(t.icon);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATES.map((t) => (
                  <SelectItem key={t.key} value={t.key}>
                    {t.icon ? `${t.icon} ` : ""}
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sp-name">Name</Label>
            <Input
              id="sp-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Home Appliances"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label>Icon</Label>
            <EmojiPicker value={icon} onChange={setIcon} />
          </div>
          <div className="space-y-2">
            <Label>Section</Label>
            <Select value={section} onValueChange={(v) => setSection(v as Section)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">Personal (private)</SelectItem>
                <SelectItem value="family">Family (shared)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Creating…" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
