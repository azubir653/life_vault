// Pure reminder date math — no DB, no framework. Testable in isolation.
// A reminder anchors to a row's date value, shifted by an offset, optionally
// repeating yearly. See src/lib/reminders.test.ts.

export type OffsetUnit = "day" | "month" | "year";
export type Direction = "before" | "after";
export type RepeatMode = "none" | "yearly";

export type ReminderDef = {
  offsetValue: number;
  offsetUnit: OffsetUnit;
  direction: Direction;
  repeat: RepeatMode;
};

// Parse a "YYYY-MM-DD" (or ISO) string as a LOCAL date at midnight,
// avoiding the UTC shift `new Date("2022-01-15")` would introduce.
export function parseDateOnly(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : startOfDay(d);
  }
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addOffset(date: Date, value: number, unit: OffsetUnit, dir: Direction): Date {
  const v = dir === "before" ? -value : value;
  const d = new Date(date);
  if (unit === "day") d.setDate(d.getDate() + v);
  else if (unit === "month") d.setMonth(d.getMonth() + v);
  else d.setFullYear(d.getFullYear() + v);
  return d;
}

// Compute the next fire date for a reminder, given the row's base date.
// Returns null if the base date is unparseable.
export function computeFire(
  def: ReminderDef,
  baseDate: string,
  now: Date,
): { fire: Date; overdue: boolean; daysUntil: number } | null {
  const base = parseDateOnly(baseDate);
  if (!base) return null;
  const today = startOfDay(now);
  let fire = startOfDay(addOffset(base, def.offsetValue, def.offsetUnit, def.direction));

  if (def.repeat === "yearly") {
    // roll forward whole years until the fire date is today or later
    let guard = 0;
    while (fire < today && guard < 500) {
      fire = new Date(fire.getFullYear() + 1, fire.getMonth(), fire.getDate());
      guard++;
    }
  }

  const daysUntil = Math.round((fire.getTime() - today.getTime()) / 86_400_000);
  // one-time reminders whose date has passed are overdue; yearly always rolls forward
  const overdue = def.repeat === "none" && daysUntil < 0;
  return { fire, overdue, daysUntil };
}

// Human label like "4 years after" / "3 months before".
export function offsetLabel(def: ReminderDef): string {
  const n = def.offsetValue;
  const unit = n === 1 ? def.offsetUnit : `${def.offsetUnit}s`;
  const base = n === 0 ? "on the date" : `${n} ${unit} ${def.direction}`;
  return def.repeat === "yearly" ? `${base}, yearly` : base;
}
