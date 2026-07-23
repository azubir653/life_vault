// Single source of truth for password rules — used by the live UI checklist
// AND server-side validation so they never drift.

export const PASSWORD_RULES: { id: string; label: string; test: (p: string) => boolean }[] = [
  { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "letter", label: "Contains a letter", test: (p) => /[a-zA-Z]/.test(p) },
  { id: "number", label: "Contains a number", test: (p) => /[0-9]/.test(p) },
];

export function passwordValid(p: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(p));
}

export function passwordProblem(p: string): string | null {
  return passwordValid(p) ? null : "Password does not meet the requirements";
}
