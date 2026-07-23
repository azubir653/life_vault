// Self-check for reminder date math. Run: npx tsx src/lib/reminders.test.ts
import assert from "node:assert/strict";
import { computeFire, offsetLabel, type ReminderDef } from "./reminders";

const now = new Date(2026, 0, 15); // 2026-01-15 local

// Fridge bought 2022-01-15, remind 4 years after → fires 2026-01-15 (today)
const r1 = computeFire(
  { offsetValue: 4, offsetUnit: "year", direction: "after", repeat: "none" },
  "2022-01-15",
  now,
)!;
assert.equal(r1.fire.getFullYear(), 2026);
assert.equal(r1.daysUntil, 0);
assert.equal(r1.overdue, false);

// One-time in the past → overdue
const r2 = computeFire(
  { offsetValue: 1, offsetUnit: "year", direction: "after", repeat: "none" },
  "2022-01-15", // +1y = 2023-01-15, well before now
  now,
)!;
assert.equal(r2.overdue, true);
assert.ok(r2.daysUntil < 0);

// "3 months before" a future date
const r3 = computeFire(
  { offsetValue: 3, offsetUnit: "month", direction: "before", repeat: "none" },
  "2026-06-15",
  now,
)!;
assert.equal(r3.fire.getMonth(), 2); // March (0-indexed)
assert.equal(r3.overdue, false);
assert.ok(r3.daysUntil > 0);

// Yearly repeat rolls forward past today, never overdue
const r4 = computeFire(
  { offsetValue: 0, offsetUnit: "day", direction: "after", repeat: "yearly" },
  "2020-03-01",
  now,
)!;
assert.equal(r4.overdue, false);
assert.equal(r4.fire.getFullYear(), 2026); // next 03-01 on/after 2026-01-15
assert.equal(r4.fire.getMonth(), 2);

// Bad base date → null
assert.equal(
  computeFire(
    { offsetValue: 1, offsetUnit: "year", direction: "after", repeat: "none" },
    "not-a-date",
    now,
  ),
  null,
);

// Labels
assert.equal(
  offsetLabel({ offsetValue: 4, offsetUnit: "year", direction: "after", repeat: "none" }),
  "4 years after",
);
assert.equal(
  offsetLabel({ offsetValue: 3, offsetUnit: "month", direction: "before", repeat: "yearly" }),
  "3 months before, yearly",
);

console.log("✓ reminders date math checks passed");
