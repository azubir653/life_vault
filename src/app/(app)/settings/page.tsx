"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/password-input";
import { PasswordFields } from "@/components/password-fields";
import { AppearanceDialog } from "@/components/appearance-dialog";
import { api, type Me } from "@/lib/client";
import { LABEL_KEYS, readLabels } from "@/lib/labels";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
      <h2 className="mb-4 font-display text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [labels, setLabels] = useState({ personal: "", family: "" });

  // password change
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pwValid, setPwValid] = useState(false);
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => {
    api.me().then(setMe).catch(() => {});
    setLabels(readLabels());
  }, []);

  function saveLabels() {
    localStorage.setItem(LABEL_KEYS.personal, labels.personal.trim() || "Personal");
    localStorage.setItem(LABEL_KEYS.family, labels.family.trim() || "Family");
    window.location.reload(); // let the sidebar re-read
  }

  async function changePassword() {
    setPwMsg("");
    try {
      await api.changePassword(current, next);
      setPwMsg("✓ Password updated");
      setCurrent("");
      setNext("");
    } catch (e) {
      setPwMsg((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 sm:px-8 py-8 sm:py-10 lv-rise">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Settings</h1>
        {me && (
          <p className="mt-1 text-sm text-muted-foreground">
            {me.name ?? me.email} · <span className="capitalize">{me.role}</span>
          </p>
        )}
      </div>

      <Card title="Appearance">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Theme, accent color, and layout style.
          </p>
          <AppearanceDialog
            trigger={<Button variant="outline" size="sm">Open</Button>}
          />
        </div>
      </Card>

      <Card title="Sidebar section names">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Personal section</Label>
            <Input
              value={labels.personal}
              onChange={(e) => setLabels((l) => ({ ...l, personal: e.target.value }))}
              placeholder="Personal"
            />
          </div>
          <div className="space-y-2">
            <Label>Family section</Label>
            <Input
              value={labels.family}
              onChange={(e) => setLabels((l) => ({ ...l, family: e.target.value }))}
              placeholder="Family"
            />
          </div>
        </div>
        <Button size="sm" className="mt-4" onClick={saveLabels}>
          Save names
        </Button>
      </Card>

      <Card title="Change password">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Current password</Label>
            <PasswordInput
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
            />
          </div>
          <PasswordFields
            value={next}
            onChange={setNext}
            onValidityChange={setPwValid}
            label="New password"
          />
          {pwMsg && (
            <p
              className={`text-sm ${
                pwMsg.startsWith("✓") ? "text-primary" : "text-destructive"
              }`}
            >
              {pwMsg}
            </p>
          )}
          <Button
            size="sm"
            onClick={changePassword}
            disabled={!current || !pwValid}
          >
            Update password
          </Button>
        </div>
      </Card>
    </div>
  );
}
