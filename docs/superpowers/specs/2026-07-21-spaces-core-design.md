# Spaces Core — Slice 1 Design

> LifeVault Family · First implementation slice · 2026-07-21
> Status: approved for planning

## Goal

Build the foundational Spaces engine: custom data tables with flexible columns and rows. Single user, no auth yet. Everything else in LifeVault (reminders, dashboard, export, notifications) reads off this, so it ships first.

## Scope

**In:**
- Create / rename / delete Spaces
- Define columns per Space (add / edit / delete)
- Add / edit / delete rows
- Table view per Space
- Row Detail slide-over panel
- Sidebar with Personal / Family groups
- REST API for all of the above

**Out (later slices, must not require rebuild):**
- Auth + RBAC
- Reminders engine
- Notifications
- Dashboard data widgets
- PWA
- Export (PDF/CSV)
- Column types: File/Image, Rating, Rich Text
- Tags
- Framer Motion animations (CSS transition used now)

## Decisions

| Decision | Choice | Reasoning |
|---|---|---|
| Column definitions storage | JSON blob on Space | Matches "row data as JSON" decision; no per-space migrations; only ever read with the Space |
| Space grouping | `section` enum (personal \| family) from day 1 | Sidebar renders two groups immediately; one field avoids reshuffle later |
| Column types v1 | 7: text, number, date, dropdown, yesno, currency, link | Currency + link are formatted text (near-free); File/Image + Rating + RichText need real infra, deferred |
| Database | MySQL via XAMPP local (phpMyAdmin), Prisma ORM | Per CLAUDE.md §03; `DATABASE_URL` in `.env` |
| Slide-over animation | CSS transition | YAGNI on Framer Motion until animation gets rich |

## Data Model (Prisma → MySQL)

```prisma
model Space {
  id        String   @id @default(cuid())
  name      String
  section   Section
  icon      String?              // optional emoji
  columns   Json                 // ColumnDef[]
  rows      Row[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Row {
  id        String   @id @default(cuid())
  spaceId   String
  space     Space    @relation(fields: [spaceId], references: [id], onDelete: Cascade)
  data      Json                 // { [columnId]: value }
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([spaceId])
}

enum Section {
  personal
  family
}
```

**ColumnDef shape (in `columns` JSON):**
```ts
type ColumnType = 'text' | 'number' | 'date' | 'dropdown' | 'yesno' | 'currency' | 'link'
type ColumnDef = {
  id: string          // stable id, used as key in Row.data
  name: string
  type: ColumnType
  options?: string[]  // dropdown only
}
```

Row values keyed by column `id` (not name) so renaming a column never orphans data.

## REST API

API-first per CLAUDE.md §03 (Flutter-ready). Next.js App Router route handlers.

| Method | Path | Action |
|---|---|---|
| GET | `/api/spaces` | list spaces (both sections) |
| POST | `/api/spaces` | create space `{name, section, icon?, columns?}` |
| GET | `/api/spaces/[id]` | one space + its rows |
| PATCH | `/api/spaces/[id]` | update name/section/icon/columns |
| DELETE | `/api/spaces/[id]` | delete space (cascades rows) |
| POST | `/api/spaces/[id]/rows` | add row `{data}` |
| PATCH | `/api/rows/[id]` | update row `{data}` |
| DELETE | `/api/rows/[id]` | delete row |

Validation at the boundary: reject unknown column ids in row `data`, reject values whose type mismatches the column def, require `options` non-empty for dropdown columns.

## UI

1. **Sidebar** — Dashboard link (stub page), "Personal" and "Family" group headers each listing that section's spaces, "+ New Space" button (opens create dialog: name, section, icon). Section labels renameable is a later slice; hardcode labels now.
2. **Space page** (`/spaces/[id]`) — table: column names as headers, rows rendered by type (date → formatted date, dropdown → value, yesno → checkmark, currency → formatted, link → anchor). "+ Add row", "+ Add column" (column editor dialog: name + type + options for dropdown). Delete row/column via row/column menu.
3. **Row Detail slide-over** — click a row → right-side panel slides in (CSS transition), every field editable by its type, Save / Delete. Close on backdrop click or Esc.

**Deps to add:** `prisma`, `@prisma/client`, shadcn/ui components (button, input, select, dialog, table, checkbox).

## Testing

One API integration check: create space → add a column → add a row → read space back. Assert the JSON round-trips (column def present, row value keyed by column id, types preserved). Smallest thing that fails if the JSON storage or validation breaks.

## Forward compatibility

- New column types: extend `ColumnType` union + add a renderer. No migration.
- Auth/RBAC: add `ownerId` / role fields to Space; rows untouched.
- Reminders: new table referencing Space + a Date column id; reads existing rows.
- Dashboard/export/notifications: read existing Spaces + Rows.
