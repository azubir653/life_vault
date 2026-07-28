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
import { useRef } from "react";
import { RichTextEditor } from "@/components/rich-text-editor";
import { api } from "@/lib/client";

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
    case "rating":
      return (
        <StarRating value={typeof value === "number" ? value : 0} onChange={onChange} />
      );
    case "image":
      return (
        <ImageField value={typeof value === "string" ? value : ""} onChange={onChange} />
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

// Clickable 5-star rating input.
function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-0.5 text-xl leading-none">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n === value ? 0 : n)}
          className={n <= value ? "text-amber-500" : "text-muted-foreground/40"}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// Single-image field: upload → stores an id; shows a thumbnail.
function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/uploads/${value}`}
          alt="preview"
          className="h-16 w-16 rounded-md border border-border object-cover"
        />
      ) : (
        <div className="grid h-16 w-16 place-items-center rounded-md border border-dashed border-border text-muted-foreground">
          🖼
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const { id } = await api.uploadImage(f);
          onChange(id);
          if (input.current) input.current.value = "";
        }}
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="rounded-md border border-border px-2 py-1 text-xs hover:bg-accent"
        >
          {value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-destructive"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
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
    case "rating": {
      const n = typeof value === "number" ? value : 0;
      return (
        <span className="text-amber-500">
          {"★".repeat(n)}
          <span className="text-muted-foreground/40">{"★".repeat(5 - n)}</span>
        </span>
      );
    }
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      return (
        <img
          src={`/api/uploads/${String(value)}`}
          alt=""
          className="h-9 w-9 rounded object-cover"
        />
      );
    default:
      return String(value);
  }
}
