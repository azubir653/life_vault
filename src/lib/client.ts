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
  pinned: boolean;
  locked: boolean;
  columns: ColumnDef[];
};

export type RowRec = { id: string; spaceId: string; data: RowData };

export type Tag = { id: string; name: string };
export type TagCount = { id: string; name: string; count: number };
export type TaggedRow = {
  rowId: string;
  spaceId: string;
  spaceName: string;
  spaceIcon: string | null;
  title: string | null;
};

export type Attachment = {
  id: string;
  filename: string;
  mime: string;
  size: number;
  createdAt: string;
};

export type AccessLevel = "viewer" | "editor";

export type SpaceMember = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  level: AccessLevel;
};
export type AccessCandidate = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};
export type SpaceAccessData = { members: SpaceMember[]; candidates: AccessCandidate[] };

export type Role = "admin" | "member" | "viewer";

export type Me = {
  id: string;
  email: string | null;
  name: string | null;
  role: Role;
};

export type Member = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  createdAt: string;
};

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `request failed (${res.status})`);
  }
  return res.json();
}

export type OffsetUnit = "day" | "month" | "year";
export type Direction = "before" | "after";
export type RepeatMode = "none" | "yearly";

// A stored reminder record (as returned for a row).
export type Reminder = {
  id: string;
  rowId: string;
  columnId: string;
  offsetValue: number;
  offsetUnit: OffsetUnit;
  direction: Direction;
  repeat: RepeatMode;
  note: string | null;
};

// A resolved reminder with its computed fire date (dashboard / due list).
export type ReminderItem = {
  id: string;
  rowId: string;
  spaceId: string;
  spaceName: string;
  spaceIcon: string | null;
  title: string | null;
  columnName: string;
  offset: string;
  note: string | null;
  fire: string;
  daysUntil: number;
  overdue: boolean;
};

export type NotificationKind = "notice" | "message" | "reminder";
export type Notification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string | null;
  link: string | null;
  fromId: string | null;
  read: boolean;
  createdAt: string;
};
export type NotificationList = { items: Notification[]; unread: number };
export type Recipient = { id: string; name: string | null; email: string };

export type DashboardData = {
  overdue: ReminderItem[];
  upcoming: ReminderItem[];
  spaces: {
    id: string;
    name: string;
    icon: string | null;
    section: Section;
    pinned: boolean;
    rowCount: number;
    updatedAt: string;
  }[];
  recent: {
    id: string;
    spaceId: string;
    spaceName: string;
    spaceIcon: string | null;
    title: string | null;
    updatedAt: string;
  }[];
};

export const api = {
  me: () => fetch("/api/me").then(json<Me>),
  changePassword: (current: string, next: string) =>
    fetch("/api/me/password", {
      method: "PATCH",
      body: JSON.stringify({ current, next }),
    }).then(json<{ ok: boolean }>),
  dashboard: () => fetch("/api/dashboard").then(json<DashboardData>),

  // — notifications —
  notifications: () => fetch("/api/notifications").then(json<NotificationList>),
  recipients: () => fetch("/api/notifications/recipients").then(json<Recipient[]>),
  sendNotification: (data: {
    toAll?: boolean;
    toUserId?: string;
    title: string;
    body?: string;
    link?: string;
  }) =>
    fetch("/api/notifications", { method: "POST", body: JSON.stringify(data) }).then(
      json<{ sent: number }>,
    ),
  markRead: (id?: string) =>
    fetch("/api/notifications/read", {
      method: "POST",
      body: JSON.stringify(id ? { id } : {}),
    }).then(json<{ updated: number }>),

  // — members (admin only) —
  listUsers: () => fetch("/api/users").then(json<Member[]>),
  createUser: (data: { email: string; name?: string; role: Role; password: string }) =>
    fetch("/api/users", { method: "POST", body: JSON.stringify(data) }).then(json<Member>),
  updateUser: (
    id: string,
    data: { name?: string; role?: Role; password?: string },
  ) =>
    fetch(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }).then(
      json<Member>,
    ),
  deleteUser: (id: string) =>
    fetch(`/api/users/${id}`, { method: "DELETE" }).then(json<{ ok: boolean }>),

  resetColumn: (spaceId: string, columnId: string) =>
    fetch(`/api/spaces/${spaceId}/reset-column`, {
      method: "POST",
      body: JSON.stringify({ columnId }),
    }).then(json<{ reset: number }>),

  listSpaces: () => fetch("/api/spaces").then(json<Space[]>),
  getSpace: (id: string) =>
    fetch(`/api/spaces/${id}`).then(
      json<Space & { rows: RowRec[]; canManage: boolean; canWrite: boolean }>,
    ),

  // — per-space sharing (owner/admin only) —
  listAccess: (spaceId: string) =>
    fetch(`/api/spaces/${spaceId}/access`).then(json<SpaceAccessData>),
  setAccess: (spaceId: string, userId: string, level: AccessLevel) =>
    fetch(`/api/spaces/${spaceId}/access`, {
      method: "POST",
      body: JSON.stringify({ userId, level }),
    }).then(json<unknown>),
  removeAccess: (spaceId: string, userId: string) =>
    fetch(`/api/spaces/${spaceId}/access/${userId}`, { method: "DELETE" }).then(
      json<{ ok: boolean }>,
    ),
  createSpace: (data: {
    name: string;
    section: Section;
    icon?: string;
    columns?: ColumnDef[];
  }) =>
    fetch("/api/spaces", { method: "POST", body: JSON.stringify(data) }).then(
      json<Space>,
    ),
  updateSpace: (
    id: string,
    data: Partial<Pick<Space, "name" | "section" | "icon" | "columns" | "pinned" | "locked">>,
  ) =>
    fetch(`/api/spaces/${id}`, { method: "PATCH", body: JSON.stringify(data) }).then(
      json<Space>,
    ),
  deleteSpace: (id: string) =>
    fetch(`/api/spaces/${id}`, { method: "DELETE" }).then(json<{ ok: boolean }>),
  // — reminders —
  listReminders: (rowId: string) =>
    fetch(`/api/rows/${rowId}/reminders`).then(json<Reminder[]>),
  addReminder: (
    rowId: string,
    def: {
      columnId: string;
      offsetValue: number;
      offsetUnit: OffsetUnit;
      direction: Direction;
      repeat: RepeatMode;
      note?: string;
    },
  ) =>
    fetch(`/api/rows/${rowId}/reminders`, {
      method: "POST",
      body: JSON.stringify(def),
    }).then(json<Reminder>),
  deleteReminder: (id: string) =>
    fetch(`/api/reminders/${id}`, { method: "DELETE" }).then(json<{ ok: boolean }>),

  // — tags —
  listTags: () => fetch("/api/tags").then(json<TagCount[]>),
  tagRows: (tagId: string) => fetch(`/api/tags/${tagId}/rows`).then(json<TaggedRow[]>),
  listRowTags: (rowId: string) => fetch(`/api/rows/${rowId}/tags`).then(json<Tag[]>),
  addRowTag: (rowId: string, name: string) =>
    fetch(`/api/rows/${rowId}/tags`, { method: "POST", body: JSON.stringify({ name }) }).then(
      json<Tag>,
    ),
  removeRowTag: (rowId: string, tagId: string) =>
    fetch(`/api/rows/${rowId}/tags/${tagId}`, { method: "DELETE" }).then(
      json<{ ok: boolean }>,
    ),

  // — image-column uploads —
  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return fetch("/api/uploads", { method: "POST", body: fd }).then(json<{ id: string }>);
  },

  // — attachments —
  listAttachments: (rowId: string) =>
    fetch(`/api/rows/${rowId}/attachments`).then(json<Attachment[]>),
  uploadAttachment: (rowId: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return fetch(`/api/rows/${rowId}/attachments`, { method: "POST", body: fd }).then(
      json<Attachment>,
    );
  },
  deleteAttachment: (id: string) =>
    fetch(`/api/attachments/${id}`, { method: "DELETE" }).then(json<{ ok: boolean }>),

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
