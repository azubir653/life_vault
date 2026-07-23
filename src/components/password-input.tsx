"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

// Password input with a show/hide toggle. Drop-in wherever a password is typed.
export function PasswordInput({
  value,
  onChange,
  id,
  autoComplete = "off",
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  id?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground"
      >
        {show ? "🙈" : "👁"}
      </button>
    </div>
  );
}
