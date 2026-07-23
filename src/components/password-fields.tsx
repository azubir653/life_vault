"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/password-input";
import { PASSWORD_RULES, passwordValid } from "@/lib/password";

// Password + confirm with a LIVE requirements checklist and match indicator.
// Reports validity to the parent via onValidityChange.
// optional=true → empty password is valid (means "leave unchanged", for edit forms).
export function PasswordFields({
  value,
  onChange,
  onValidityChange,
  label = "Password",
  optional = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onValidityChange: (valid: boolean) => void;
  label?: string;
  optional?: boolean;
}) {
  const [confirm, setConfirm] = useState("");

  const untouched = optional && value === "" && confirm === "";
  const rulesPass = passwordValid(value);
  const matches = value === confirm;
  const valid = untouched || (rulesPass && matches);

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label>{label}</Label>
        <PasswordInput value={value} onChange={onChange} autoComplete="new-password" />
      </div>

      {!untouched && (
        <>
          <ul className="space-y-1">
            {PASSWORD_RULES.map((r) => {
              const ok = r.test(value);
              return (
                <li
                  key={r.id}
                  className={`flex items-center gap-2 text-xs ${
                    ok ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <span>{ok ? "✓" : "○"}</span>
                  {r.label}
                </li>
              );
            })}
          </ul>

          <div className="space-y-2">
            <Label>Confirm {label.toLowerCase()}</Label>
            <PasswordInput
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
            />
            {confirm.length > 0 && (
              <p className={`text-xs ${matches ? "text-primary" : "text-destructive"}`}>
                {matches ? "✓ Passwords match" : "✕ Passwords don’t match"}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
