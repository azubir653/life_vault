# CLAUDE.md — LifeVault Family Life OS
> Master context file for AI-assisted development. Keep this file updated as decisions are made.
> Last updated: July 2026 · Scope v1.2

> **Workflow:** This project uses Claude Code. CLAUDE.md is automatically read and updated by Claude Code as development progresses — decisions, conventions, and open questions should be kept current here.

---

## 01 · What Is LifeVault

LifeVault Family is a **private, web-based life management system** — a second brain for the entire family. Every appliance, vehicle, maintenance record, shopping list, investment, idea, and anything else that matters is stored, tracked, and never forgotten.

- **NOT** a public product
- **NOT** a social network
- **NOT** Notion — no freeform blocks
- **NOT** over-engineered — build clean for today, rethink for tomorrow
- **IS** a private family OS — structured data tables, flexible columns, smart reminders

---

## 02 · Current Phase

> **Brainstorming & Planning Phase**

- Do NOT make final technology or architecture decisions without discussion
- Always ask before assuming
- Keep suggestions practical and grounded
- We are mapping features, UX flows, data models, and folder structure

---

## 03 · Tech Stack (Decided)

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) | Full-stack, one Node process |
| Styling | Tailwind CSS | |
| UI Components | shadcn/ui | Beautiful, accessible, Tailwind-native components |
| Animations | Framer Motion | Page transitions, slide-overs, micro-interactions, iOS-feel |
| Database | MySQL | Hostinger shared hosting (local: XAMPP) |
| ORM | Prisma | Type-safe, Eloquent-like feel |
| Auth | NextAuth.js | Sessions + RBAC |
| Rich Text | Tiptap | For notes inside Row Detail Modal |
| File Storage | Server local storage | Migrate to Cloudflare R2 later |
| Reminders | node-cron | Background job scheduler |
| PWA | next-pwa | Installable, offline, push notifications |
| Hosting | Hostinger Shared (Business) | VPS upgrade later when needed |
| Dev Environment | Mac Apple Silicon + XAMPP | Local MySQL |

> **Dev note:** Owner is not deeply familiar with the Next.js ecosystem, folder structure, or App Router conventions. Explain decisions clearly. Prefer explicit over clever.

---

## 04 · Core Concepts

### Spaces
- Unlimited custom data tables — created, edited, deleted by Admin anytime
- Each Space has custom columns and custom rows
- No hardcoded modules — fully flexible
- **Flexibility sweet spot:** structured data tables with custom columns + custom dropdowns — NOT Notion freeform blocks

### Column Types
Text · Number · Date · Dropdown · Yes/No · Currency · File/Image · Rating · Link · Rich Text

### Row Detail Modal
- Every row opens in a slide-over panel (right side, no page reload)
- View/edit all fields, attachments, notes (rich text via Tiptap), reminders, activity log

### Attachments
- Photos, receipts, PDFs per row
- Stored on server local storage
- Preview supported inside the Row Detail Modal

### Reminders Engine
- Attach reminders to any Date-type column in any Space
- Set offset: X days / months / years before or after the date
- Repeat options: one-time · yearly · custom interval
- Example: Fridge purchased Jan 2022 → remind in 4 years → fires Jan 2026
- Example: Bike oil change → remind every 3 months

### Tags
- Label any row across any Space
- Global filter and search by tag

### Data Model
- Row data stored as JSON — flexible, no rigid fixed columns, fully queryable

### API-First
- All features exposed via clean REST API
- Flutter-ready for future mobile app without rework

---

## 05 · People & Access (RBAC)

| Role | Access |
|---|---|
| Admin | Full access — all spaces, all members, all settings, push notifications to all |
| Member | Sees shared spaces, can add/edit rows, can send notifications if Admin allows |
| Viewer | Read-only access to shared spaces |
| Private Space | Owner-only — never visible to anyone else, including Admin |

> **Account creation:** No self-signup. Every account is created by the Super Admin (Admin). No public registration page. Admin provisions each member's login and assigns role.

---

## 06 · Sidebar Navigation

The sidebar is split into two clearly labelled sections. Both section names are fully renameable by the user or Admin.

| Item | Detail |
|---|---|
| Dashboard | Always visible at top — quick overview and reminders |
| Notifications | Bell icon with unread count — in-app notification center |
| Personal Section | Private spaces — visible only to the owner. Label renameable (e.g. "My Space", "Personal", "Private") |
| Family Section | Shared spaces — visible to all permitted members. Label renameable (e.g. "Our Family", "Home", "Shared") |
| Settings | Always at bottom — profile, theme, notification preferences |

> On mobile, the sidebar collapses into a bottom navigation bar for a native iPhone-style feel.

---

## 07 · Dashboard

- Upcoming reminders — next 7 / 30 days view
- Overdue items — anything past due date, highlighted
- Recently updated rows — across all spaces
- Quick Add — add an item to any space without opening it
- Space summary cards — at-a-glance status per space
- Countdown timers — e.g. "Fridge: 2 years 3 months old → upgrade reminder set"

---

## 08 · Notifications

- In-app notification center — bell icon, unread count, mark as read
- Admin notices — Admin can push announcements to all users or specific members
- User-to-user notifications — members can notify each other (if Admin allows)
- Automated reminder notifications — system fires based on reminder engine
- Email notifications — for reminders and important alerts
- PWA push notifications — Android + iOS (Safari 16.4+)

---

## 09 · UI & Theming

- Admin dashboard layout on desktop — sidebar navigation
- Mobile — collapses to bottom navigation bar (native iPhone-style feel)
- Each user saves their own UI preferences independently
- Dark / Light mode toggle — per user
- Accent color picker — user chooses personal highlight colour
- 4–5 predefined curated themes — one-click selectable
- Smooth animations — Framer Motion for page transitions, slide-overs, micro-interactions
- Native iOS-style feel on mobile — smooth, clean, gesture-friendly
- Fully responsive — phone, tablet, desktop

---

## 10 · PWA

- Installable on iPhone and Android home screen — no app store needed
- Works offline for viewing cached data
- Push notifications on Android + iOS (Safari 16.4+)
- Native-feeling transitions and navigation on mobile

---

## 11 · Export

- PDF export per Space — full table view
- PDF export per Row — detail view with all fields and notes
- Future: CSV / Excel export
- Future: Scheduled email digest reports

---

## 12 · Example Spaces (Reference)

| Space | What it tracks |
|---|---|
| Home Appliances | Fridge, AC, washing machine, bulbs, water heater |
| Car & Bike Maintenance | Oil changes, service history, tuning records |
| Shopping & Needs | Grocery list, wishlist, mom's list |
| Business Ideas | Sector, stage, notes, priority rating |
| Investments | Stocks, property, gold, crypto |
| Stock Items | Chargers, cables, consumables tracker |
| Improvement Wishlist | Gadgets, home upgrades to buy eventually |

---

## 13 · Future Roadmap (Out of Scope Now)

> These will be re-evaluated and redesigned when the time comes. Nothing below influences current build decisions.

- AI integration — smart suggestions, auto-reminders, natural language search
- Wallet & Expense Tracker — spending, budgets, bills per category
- MCP Tools — connect external services, automate tasks
- Flutter mobile app — iOS & Android (API already ready for this)
- Multi-tenant SaaS — other families subscribe (full rethink when ready)
- WhatsApp / SMS notifications
- CSV / Excel import to populate Spaces fast
- File storage migration — local → Cloudflare R2 or similar
- VPS upgrade — when scale or features demand it

---

## 14 · Decisions Log

> Record every confirmed decision here. Date and note the reasoning.

| Date | Decision | Reasoning |
|---|---|---|
| Jul 2026 | Next.js App Router chosen | Full-stack, one process, API routes built-in |
| Jul 2026 | MySQL on Hostinger | Existing hosting, familiar, Prisma handles ORM layer |
| Jul 2026 | Prisma as ORM | Type-safe, great DX, works well with Next.js |
| Jul 2026 | shadcn/ui for components | Accessible, Tailwind-native, consistent design system |
| Jul 2026 | Framer Motion for animations | iOS-feel transitions, slide-overs, micro-interactions |
| Jul 2026 | Tiptap for rich text | Best-in-class React rich text, used in Row notes |
| Jul 2026 | Row data stored as JSON | Flexible columns without schema migrations per Space |
| Jul 2026 | Local file storage first | Simple to start, migrate to R2 later |
| Jul 2026 | API-first design | Future Flutter app compatibility |
| Jul 2026 | Sidebar with renameable sections | Personal + Family sections, user-controlled labels |
| Jul 2026 | No self-signup — Super Admin creates all accounts | Private family OS, closed system, no public registration |
| Jul 2026 | Build started with **Spaces Core** slice (single-user, no auth) | Foundation everything else reads off; ship first. See `docs/superpowers/specs/2026-07-21-spaces-core-design.md` |
| Jul 2026 | Column definitions stored as JSON blob on Space (not separate table) | Matches "row data as JSON"; no per-space migrations; only ever read with the Space |
| Jul 2026 | `section` enum (personal \| family) on Space from day 1 | Sidebar renders two groups immediately; one field avoids reshuffle |
| Jul 2026 | v1 column types = 7 (text, number, date, dropdown, yesno, currency, link) | File/Image, Rating, Rich Text deferred — need real infra (uploads, Tiptap) |
| Jul 2026 | Prisma 7 with `@prisma/adapter-mariadb` driver adapter | Prisma 7 requires a driver adapter; XAMPP runs MariaDB (also speaks MySQL) |
| Jul 2026 | Native `<input type="date">`, CSS-transition slide-over | YAGNI — no date-picker lib; Framer Motion deferred until animation gets rich |
| Jul 2026 | **Auth slice**: Auth.js (next-auth v5) Credentials + JWT sessions | No DB session table needed (fits shared hosting); split edge-safe `auth.config.ts` for middleware, node `auth.ts` for authorize |
| Jul 2026 | Passwords hashed with bcryptjs (cost 12) | Pure-JS, no native build on shared hosting |
| Jul 2026 | Roles: admin / member / viewer; viewer = read-only | Maps CLAUDE.md §05; RBAC enforced server-side in `src/lib/guard.ts` |
| Jul 2026 | Personal spaces isolated by `Space.ownerId` (hidden even from admin) | Matches §05 "Private Space owner-only"; guard returns 404 to not leak existence |
| Jul 2026 | Super-admin seeded from env via `scripts/seed-admin.ts` | No self-signup; admin provisions others (user-mgmt UI = later slice) |
| Jul 2026 | Appearance prefs in localStorage (theme/accent/style) | Per-browser now; migrate to per-user DB once auth UI matures |
| Jul 2026 | **Per-space RBAC**: family spaces shared explicitly via `SpaceAccess` (viewer/editor) | §05 "shared spaces" is explicit, not all-family; owner + global admin have implicit full access + manage; personal stays owner-only. Enforced in `src/lib/guard.ts` (`requireSpaceAccess`, `requireSpaceManage`, `visibleSpacesWhere`) |

---

## 15 · Open Questions (To Be Decided)

> Add questions here as they come up. Remove when resolved and log in Decisions Log.

- [x] ~~Folder structure~~ — `src/app` (routes + `api/`), `src/components` (UI + feature components), `src/lib` (prisma, columns, client, api helpers). Layer-based, simple.
- [x] ~~How are Space column definitions stored?~~ — JSON blob on Space (see Decisions Log).
- [ ] File upload size limits and allowed types?
- [ ] How does node-cron run on Hostinger shared hosting? (may be a limitation — shared hosting may not support persistent background jobs)
- [ ] Offline strategy — what data gets cached via PWA service worker?
- [ ] How many family members realistically? (affects RBAC complexity)
- [ ] Email provider for notifications? (Resend, Nodemailer + SMTP, etc.)

---

## 16 · Coding Conventions (To Be Defined)

> Populate this section as conventions are agreed upon.

- Folder structure: `src/app` (pages + `api/` route handlers), `src/components` (`ui/` = shadcn, rest = feature components), `src/lib` (prisma client, columns/validation, client fetch helpers, api helpers). `src/generated/prisma` = Prisma client (git-ignored, run `prisma generate`).
- API routes: REST under `src/app/api/`. `spaces`, `spaces/[id]`, `spaces/[id]/rows`, `rows/[id]`. Handlers wrapped in `handle()` (`src/lib/api.ts`) → `ValidationError` = 400.
- Validation lives in `src/lib/columns.ts` (`parseColumns`, `parseRowData`) — the single source of truth for column/row shape. Self-check: `npx tsx src/lib/columns.test.ts`.
- Prisma 7: no `url` in schema — connection in `prisma.config.ts` (reads `DATABASE_URL` via dotenv). Client via `@prisma/adapter-mariadb` in `src/lib/prisma.ts`.
- [ ] Component naming convention TBD
- [ ] Environment variables naming TBD

### Local dev setup
1. XAMPP → start MySQL module (not just Apache). DB `lifevault` exists.
2. Set `AUTH_SECRET` + `SUPER_ADMIN_*` in `.env`, then seed: `npx tsx scripts/seed-admin.ts`.
3. `npm run dev` → http://localhost:3000 → redirects to `/login`. Sign in with the super-admin creds.
4. Tests: `npx tsx src/lib/columns.test.ts` (pure) · `npx tsx scripts/db-roundtrip.ts` (needs DB).
4. **Known XAMPP issue:** MariaDB was upgraded (100108→100428) but system tables weren't — `prisma migrate` fails with "Column count of mysql.proc is wrong". Tables were created via raw SQL (`prisma db execute`) as a workaround. To fix properly: `sudo /Applications/XAMPP/xamppfiles/bin/mysql_upgrade --force -u root --socket=/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock`, then `prisma migrate dev` can baseline.

---

*LifeVault Family · CLAUDE.md · Living document — update as the project evolves*a