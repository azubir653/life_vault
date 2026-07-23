"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, type AccessLevel, type SpaceAccessData } from "@/lib/client";

export function ShareDialog({ spaceId }: { spaceId: string }) {
  const [data, setData] = useState<SpaceAccessData | null>(null);
  const [pick, setPick] = useState("");
  const [pickLevel, setPickLevel] = useState<AccessLevel>("viewer");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.listAccess(spaceId).then(setData).catch((e) => setError((e as Error).message));
  }, [spaceId]);

  async function change(userId: string, level: AccessLevel) {
    await api.setAccess(spaceId, userId, level);
    load();
  }
  async function add() {
    if (!pick) return;
    await api.setAccess(spaceId, pick, pickLevel);
    setPick("");
    load();
  }
  async function remove(userId: string) {
    await api.removeAccess(spaceId, userId);
    load();
  }

  return (
    <Dialog onOpenChange={(o) => o && load()}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline">
            Share
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Share this space</DialogTitle>
        </DialogHeader>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="space-y-4">
          {/* current members */}
          <div className="space-y-2">
            {data?.members.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Not shared with anyone yet. Owner and admins always have access.
              </p>
            )}
            {data?.members.map((m) => (
              <div key={m.id} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{m.name ?? m.email}</div>
                  <div className="truncate text-xs text-muted-foreground">{m.email}</div>
                </div>
                <Select
                  value={m.level}
                  onValueChange={(v) => change(m.id, v as AccessLevel)}
                >
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Viewer</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                  </SelectContent>
                </Select>
                <button
                  onClick={() => remove(m.id)}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* add someone */}
          {data && data.candidates.length > 0 && (
            <div className="flex items-center gap-2 border-t border-border pt-4">
              <Select value={pick} onValueChange={(v) => setPick(v ?? "")}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Add a member…" />
                </SelectTrigger>
                <SelectContent>
                  {data.candidates.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name ?? c.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={pickLevel} onValueChange={(v) => setPickLevel(v as AccessLevel)}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" onClick={add} disabled={!pick}>
                Add
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
