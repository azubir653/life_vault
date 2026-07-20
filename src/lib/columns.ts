// Column definitions + validation for Spaces.
// Column defs live in Space.columns (JSON). Row values live in Row.data,
// keyed by column id (not name) so renaming a column never orphans data.
// See docs/superpowers/specs/2026-07-21-spaces-core-design.md

export const COLUMN_TYPES = [
  "text",
  "number",
  "date",
  "dropdown",
  "yesno",
  "currency",
  "link",
] as const;

export type ColumnType = (typeof COLUMN_TYPES)[number];

export type ColumnDef = {
  id: string;
  name: string;
  type: ColumnType;
  options?: string[]; // dropdown only, non-empty
};

export type RowData = Record<string, unknown>;

// Thrown on any invalid column def or row value. API routes turn this into 400.
export class ValidationError extends Error {}

function isType(t: unknown): t is ColumnType {
  return typeof t === "string" && (COLUMN_TYPES as readonly string[]).includes(t);
}

// Validate + normalize a set of column defs (from client input).
export function parseColumns(input: unknown): ColumnDef[] {
  if (!Array.isArray(input)) throw new ValidationError("columns must be an array");
  const ids = new Set<string>();
  return input.map((raw, i) => {
    if (typeof raw !== "object" || raw === null)
      throw new ValidationError(`column ${i} must be an object`);
    const c = raw as Record<string, unknown>;
    const id = typeof c.id === "string" && c.id ? c.id : `col_${i}_${randomId()}`;
    if (ids.has(id)) throw new ValidationError(`duplicate column id: ${id}`);
    ids.add(id);
    if (typeof c.name !== "string" || !c.name.trim())
      throw new ValidationError(`column ${i} needs a name`);
    if (!isType(c.type)) throw new ValidationError(`column ${i} has invalid type`);
    const def: ColumnDef = { id, name: c.name.trim(), type: c.type };
    if (c.type === "dropdown") {
      if (
        !Array.isArray(c.options) ||
        c.options.length === 0 ||
        !c.options.every((o) => typeof o === "string" && o.trim())
      )
        throw new ValidationError(`dropdown column "${c.name}" needs non-empty options`);
      def.options = (c.options as string[]).map((o) => o.trim());
    }
    return def;
  });
}

// Validate a single value against its column. Empty/null always allowed (optional field).
function validateValue(value: unknown, col: ColumnDef): void {
  if (value === null || value === undefined || value === "") return;
  switch (col.type) {
    case "text":
    case "link":
      if (typeof value !== "string") throw new ValidationError(`${col.name} must be text`);
      break;
    case "number":
    case "currency":
      if (typeof value !== "number" || !Number.isFinite(value))
        throw new ValidationError(`${col.name} must be a number`);
      break;
    case "date":
      // Expect ISO date string (YYYY-MM-DD or full ISO). Reject unparseable.
      if (typeof value !== "string" || Number.isNaN(Date.parse(value)))
        throw new ValidationError(`${col.name} must be a valid date`);
      break;
    case "yesno":
      if (typeof value !== "boolean") throw new ValidationError(`${col.name} must be yes/no`);
      break;
    case "dropdown":
      if (typeof value !== "string" || !col.options?.includes(value))
        throw new ValidationError(`${col.name} must be one of its options`);
      break;
  }
}

// Validate row data against the Space's columns.
// Rejects unknown column ids and type mismatches. Returns the clean data.
export function parseRowData(input: unknown, columns: ColumnDef[]): RowData {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    throw new ValidationError("row data must be an object");
  const byId = new Map(columns.map((c) => [c.id, c]));
  const data = input as RowData;
  const clean: RowData = {};
  for (const [key, value] of Object.entries(data)) {
    const col = byId.get(key);
    if (!col) throw new ValidationError(`unknown column id: ${key}`);
    validateValue(value, col);
    clean[key] = value;
  }
  return clean;
}

// Small id generator — no crypto dependency needed for column ids.
function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}
