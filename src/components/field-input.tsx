"use client";

import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ColumnDef } from "@/lib/client";
import { RichTextEditor } from "@/components/rich-text-editor";

// Renders the right input for a column's type. Used by add-row and row detail.
// ponytail: native <input type="date"> instead of a picker lib.
export function FieldInput({
  col,
  value,
  onChange,
}: {
  col: ColumnDef;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  switch (col.type) {
    case "number":
    case "currency":
      return (
        <Input
          type="number"
          value={value == null ? "" : String(value)}
          onChange={(e) =>
            onChange(e.target.value === "" ? null : Number(e.target.value))
          }
        />
      );
    case "date":
      return (
        <Input
          type="date"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value || null)}
        />
      );
    case "yesno":
      return (
        <Checkbox
          checked={value === true}
          onCheckedChange={(c) => onChange(c === true)}
        />
      );
    case "richtext":
      return (
        <RichTextEditor
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
        />
      );
    case "dropdown":
      return (
        <Select
          value={typeof value === "string" ? value : ""}
          onValueChange={onChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select…" />
          </SelectTrigger>
          <SelectContent>
            {col.options?.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    default: // text, link
      return (
        <Input
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={col.type === "link" ? "https://…" : undefined}
        />
      );
  }
}

// Read-only display of a cell value in the table.
export function formatCell(col: ColumnDef, value: unknown): React.ReactNode {
  if (value == null || value === "") return <span className="text-muted-foreground">—</span>;
  switch (col.type) {
    case "yesno":
      return value ? "✓" : "—";
    case "currency":
      return typeof value === "number"
        ? value.toLocaleString(undefined, { style: "currency", currency: "USD" })
        : String(value);
    case "link":
      return (
        <a
          href={String(value)}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline"
          onClick={(e) => e.stopPropagation()}
        >
          link
        </a>
      );
    case "richtext": {
      // strip tags for a compact table preview
      const text = String(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      return (
        <span className="text-muted-foreground">
          {text.length > 60 ? text.slice(0, 60) + "…" : text || "—"}
        </span>
      );
    }
    default:
      return String(value);
  }
}
