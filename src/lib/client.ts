// Client-side API helpers + shared types. Thin fetch wrappers over the REST API.
import type { ColumnDef, RowData } from "./columns";
export type { ColumnDef, ColumnType, RowData } from "./columns";
export { COLUMN_TYPES } from "./columns";

export type Section = "personal" | "family";

export type Space = {
  id: string;
  name: string;
  section: Section;
  icon: string | null;
  columns: ColumnDef[];
};

export type RowRec = { id: string; spaceId: string; data: RowData };

export type Me = {
  id: string;
  email: string | null;
  name: string | null;
  role: "admin" | "member" | "viewer";
};

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  me: () => fetch("/api/me").then(json<Me>),
  listSpaces: () => fetch("/api/spaces").then(json<Space[]>),
  getSpace: (id: string) =>
    fetch(`/api/spaces/${id}`).then(json<Space & { rows: RowRec[] }>),
  createSpace: (data: {
    name: string;
    section: Section;
    icon?: string;
    columns?: ColumnDef[];
  }) =>
    fetch("/api/spaces", { method: "POST", body: JSON.stringify(data) }).then(
      json<Space>,
    ),
  updateSpace: (id: string, data: Partial<Pick<Space, "name" | "section" | "icon" | "columns">>) =>
    fetch(`/api/spaces/${id}`, { method: "PATCH", body: JSON.stringify(data) }).then(
      json<Space>,
    ),
  deleteSpace: (id: string) =>
    fetch(`/api/spaces/${id}`, { method: "DELETE" }).then(json<{ ok: boolean }>),
  addRow: (spaceId: string, data: RowData) =>
    fetch(`/api/spaces/${spaceId}/rows`, {
      method: "POST",
      body: JSON.stringify({ data }),
    }).then(json<RowRec>),
  updateRow: (id: string, data: RowData) =>
    fetch(`/api/rows/${id}`, { method: "PATCH", body: JSON.stringify({ data }) }).then(
      json<RowRec>,
    ),
  deleteRow: (id: string) =>
    fetch(`/api/rows/${id}`, { method: "DELETE" }).then(json<{ ok: boolean }>),
};
