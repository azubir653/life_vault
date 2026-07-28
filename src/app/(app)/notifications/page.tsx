"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  api,
  type Notification,
  type Recipient,
  type Me,
} from "@/lib/client";

const KIND_ICON: Record<Notification["kind"], string> = {
  notice: "📣",
  message: "💬",
  reminder: "⏰",
};

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [me, setMe] = useState<Me | null>(null);
  const [people, setPeople] = useState<Recipient[]>([]);

  // compose
  const [to, setTo] = useState(""); // "" until loaded, "__all__" = broadcast
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");

  const load = () =>
    api.notifications().then((n) => setItems(n.items)).catch(console.error);

  useEffect(() => {
    load();
    api.me().then(setMe).catch(() => {});
    api.recipients().then(setPeople).catch(() => {});
    // mark all read on open, then refresh so badges clear
    api.markRead().then(load).catch(() => {});
  }, []);

  async function send() {
    setMsg("");
    try {
      const toAll = to === "__all__";
      await api.sendNotification({
        toAll: toAll || undefined,
        toUserId: toAll ? undefined : to,
        title: title.trim(),
        body: body.trim() || undefined,
      });
      setMsg("✓ Sent");
      setTitle("");
      setBody("");
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  const canSend = title.trim() && (to === "__all__" ? me?.role === "admin" : to);

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 sm:px-8 py-8 sm:py-10 lv-rise">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Reminders, announcements, and messages from your family.
        </p>
      </div>

      {/* compose */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 font-display text-lg font-semibold">Send a notification</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>To</Label>
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            >
              <option value="" disabled>
                Choose recipient…
              </option>
              {me?.role === "admin" && (
                <option value="__all__">📣 Everyone</option>
              )}
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name ?? p.email}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Dinner at 8"
            />
          </div>
          <div className="space-y-2">
            <Label>Message (optional)</Label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
          {msg && (
            <p
              className={`text-sm ${
                msg.startsWith("✓") ? "text-primary" : "text-destructive"
              }`}
            >
              {msg}
            </p>
          )}
          <Button size="sm" onClick={send} disabled={!canSend}>
            Send
          </Button>
        </div>
      </section>

      {/* inbox */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Inbox
        </h2>
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
          {items.map((n) => {
            const row = (
              <div className="flex items-start gap-3 px-4 py-3">
                <span className="text-lg leading-none">{KIND_ICON[n.kind]}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{n.title}</div>
                  {n.body && (
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {n.body}
                    </div>
                  )}
                  <div className="mt-1 text-xs text-muted-foreground/80">
                    {timeAgo(n.createdAt)}
                  </div>
                </div>
                {!n.read && (
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                )}
              </div>
            );
            return n.link ? (
              <Link key={n.id} href={n.link} className="block hover:bg-accent/40">
                {row}
              </Link>
            ) : (
              <div key={n.id}>{row}</div>
            );
          })}
          {items.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              Nothing yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
