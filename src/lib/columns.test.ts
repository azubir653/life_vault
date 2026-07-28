// Self-check for column validation (the data-integrity path).
// Run: npx tsx src/lib/columns.test.ts
import assert from "node:assert/strict";
import {
  parseColumns,
  parseRowData,
  sanitizeHtml,
  ValidationError,
  type ColumnDef,
} from "./columns";

function throws(fn: () => unknown, msg: string) {
  assert.throws(fn, ValidationError, msg);
}

// --- parseColumns ---
const cols = parseColumns([
  { id: "a", name: "Title", type: "text" },
  { id: "b", name: "Price", type: "currency" },
  { id: "c", name: "Status", type: "dropdown", options: ["open", "done"] },
  { id: "d", name: "Due", type: "date" },
  { id: "e", name: "Active", type: "yesno" },
]);
assert.equal(cols.length, 5);
assert.equal(cols[2].options?.length, 2);

// auto-generates id when missing
const auto = parseColumns([{ name: "X", type: "text" }]);
assert.ok(auto[0].id, "id auto-generated");

throws(() => parseColumns([{ name: "", type: "text" }]), "empty name rejected");
throws(() => parseColumns([{ name: "X", type: "bogus" }]), "bad type rejected");
throws(
  () => parseColumns([{ name: "S", type: "dropdown" }]),
  "dropdown without options rejected",
);
throws(
  () => parseColumns([
    { id: "x", name: "A", type: "text" },
    { id: "x", name: "B", type: "text" },
  ]),
  "duplicate id rejected",
);

// --- parseRowData ---
const good = parseRowData(
  { a: "hi", b: 9.99, c: "open", d: "2026-07-21", e: true },
  cols,
);
assert.deepEqual(good, { a: "hi", b: 9.99, c: "open", d: "2026-07-21", e: true });

// empty/null values allowed (optional fields)
assert.deepEqual(parseRowData({ a: "", b: null }, cols), { a: "", b: null });

throws(() => parseRowData({ zzz: "x" }, cols), "unknown column id rejected");
throws(() => parseRowData({ b: "notnum" }, cols), "currency type mismatch rejected");
throws(() => parseRowData({ c: "invalid" }, cols), "dropdown value not in options rejected");
throws(() => parseRowData({ d: "not-a-date" }, cols), "bad date rejected");
throws(() => parseRowData({ e: "yes" }, cols), "yesno must be boolean");

// --- richtext sanitization (stored-XSS guard) ---
const rtCols = parseColumns([{ id: "notes", name: "Notes", type: "richtext" }]);
const dirty = parseRowData(
  { notes: `<p>hi</p><script>steal()</script><a href="javascript:evil()" onclick="x()">z</a>` },
  rtCols,
);
const cleaned = dirty.notes as string;
assert.ok(!/<script/i.test(cleaned), "script tag stripped");
assert.ok(!/onclick/i.test(cleaned), "event handler stripped");
assert.ok(!/javascript:/i.test(cleaned), "javascript: url neutralized");
assert.ok(cleaned.includes("<p>hi</p>"), "safe markup kept");

assert.equal(sanitizeHtml("<b>ok</b>"), "<b>ok</b>");

console.log("✓ columns validation + sanitizer checks passed");
