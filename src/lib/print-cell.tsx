import type { ColumnDef } from "@/lib/columns";

// Server-safe cell renderer for print pages (no "use client").
export function printCell(col: ColumnDef, value: unknown) {
  if (value == null || value === "") return "—";
  switch (col.type) {
    case "yesno":
      return value ? "✓" : "✗";
    case "currency":
      return typeof value === "number"
        ? value.toLocaleString(undefined, { style: "currency", currency: "USD" })
        : String(value);
    case "rating": {
      const n = Number(value) || 0;
      return "★".repeat(n) + "☆".repeat(5 - n);
    }
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={`/api/uploads/${String(value)}`} alt="" style={{ height: 48 }} />;
    case "richtext":
      // already sanitized when stored (see src/lib/columns.ts)
      return <span dangerouslySetInnerHTML={{ __html: String(value) }} />;
    case "link":
      return <a href={String(value)}>{String(value)}</a>;
    default:
      return String(value);
  }
}
