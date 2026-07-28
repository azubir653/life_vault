"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

// Curated set — the things families track. Plus a free-type box for anything else.
const EMOJIS = [
  "🏠","🛋","🛏","🚿","🔌","💡","🧊","🧺","🧹","🔧",
  "🚗","🏍","🚲","⛽","🛞","🧰","🚙","✈️",
  "🛒","🥦","🍎","🥛","🍞","🧃","🍫","☕",
  "💰","💳","📈","🏦","🪙","🏡","💎","📊",
  "💊","🩺","🦷","🏥","🏋️","🧘","🩹","🌡",
  "🎓","📚","💼","🧾","📌","📎","🗂","📅",
  "🎁","🎮","🎧","📷","🖥","📱","🔋","⌚",
  "🐶","🐱","🌱","🪴","🧸","👕","👟","⭐",
];

// Emoji picker with a live preview trigger. Reusable across create + edit.
export function EmojiPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (emoji: string) => void;
}) {
  const [open, setOpen] = useState(false);

  function pick(e: string) {
    onChange(e);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Choose icon"
            className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card text-2xl transition-colors hover:border-primary/50"
          >
            {value || "＋"}
          </button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Choose an icon</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-8 gap-1">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => pick(e)}
              className={`grid h-9 w-9 place-items-center rounded-lg text-xl transition-colors hover:bg-accent ${
                value === e ? "bg-accent ring-2 ring-primary" : ""
              }`}
            >
              {e}
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, 4))}
            placeholder="or type any emoji"
            className="h-9"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Done
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
