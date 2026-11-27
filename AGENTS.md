# AGENTS.md — Cartonium (Cartonis)

Concise instructions for AI coding agents. Prefer `CODE_MAP.md` for path inventories and `docs/` for deeper context.

## Overview

Boardgame club platform: organize gatherings (RSVP), manage game collections (Tesera/BGG), club settings/tables, user schedules, Telegram login/notifications. Product name in UI: **Cartonis**.

## Stack

| Layer | Tech |
|-------|------|
| App | Nuxt 4 (`nuxt` ^4.4), Vue 3, Vuetify (`vuetify-nuxt-module`) |
| Data | PostgreSQL locally (embedded via `embedded-postgres`, or external via `DATABASE_URL`), Kysely + `pg` |
| Auth | `nuxt-auth-utils` sealed cookie sessions (Telegram widget + email/password) |
| Storage | Nitro `useStorage` fs driver (`gamebox-pics`, `club-avatars` under `.data/`) |
| i18n | `@nuxtjs/i18n` + `nuxt-translation-manager` (`i18n/locales/translations.csv`) |
| Server | Nitro API routes, optional Nitro tasks, Telegram bots (`typescript-telegram-bot-api`) |
| External | BoardGameGeek XML API, Tesera API, Google Sheets (bots) |
| Package manager | npm (`package-lock.json`) |
| Tests | none |

## Architecture principles

1. **File-based Nuxt routing** under `app/pages/`; club routes nest under `/clubs/[clubname]/`.
2. **Server owns DB access** — pages call `$fetch('/api/db/...')`; never query Postgres from the browser. Client only reads the session via `useUserSession()`.
3. **Transform at the boundary** — snake_case DB rows ↔ camelCase UI types in `server/transformers.ts`.
4. **Shared types** live in `shared/types/frontend.ts` (UI), `shared/types/database.ts` (Kysely DB types), `shared/types/auth.ts` (session user).
5. **Schema source of truth** is `db/schema.sql`. It is idempotent and applied automatically on startup.
6. **No Pinia** — shared UI state uses Nuxt `useState` keys: `club`, `clubPermissions`, `lastGathering`, `lastGatheringName`.
7. **Telegram bots are optional** — `server/plugins/telegram-bots-starter.ts` currently starts `botClubSchedule` only.

## Project structure (short)

```
app/           pages, components, composables, layouts, middleware, plugins, utils
server/api/    Nitro handlers (db, bgg, tesera, common, auth)
server/utils/  db (pool + embedded PG), auth, TG auth, notify, rights
server/telegram-bots/  optional side bots
shared/types/  frontend + database + auth types
db/schema.sql  schema source of truth
scripts/       create-user.mjs (local admin/email users)
i18n/locales/  translations.csv → generated *.json (gitignored)
docs/          human/AI architecture docs
CODE_MAP.md    path → role inventory (token-efficient)
```

## Coding conventions

- Vue SFCs: `<script lang="ts" setup>`, Vuetify components, utility classes (`d-flex`, `ma-3`).
- Files: **kebab-case** (`table-item.vue`, `gathering-remove.post.ts`). Composables: `useCamelCase.ts`.
- Prefer Nuxt API suffixes (`.get.ts` / `.post.ts`) for new server routes.
- UI types: camelCase. API request bodies often snake_case (`gathering_id`, `guest_id`) — match existing endpoints.
- i18n: prefer `$t('key')` / `useI18n()`; many screens still hardcode Russian — do not mass-migrate without being asked.
- Translations: edit `i18n/locales/translations.csv` only (not generated JSON). Script strings that use `$t` must be `computed` so locale switches work.
- Scoped styles preferred; SCSS only where already used (e.g. schedule board).

## Naming

| Kind | Convention |
|------|------------|
| Pages / components | kebab-case Vue files |
| Composables | `useX.ts` |
| API routes | `/api/{db\|bgg\|tesera\|common\|auth}/resource` |
| Domain types | PascalCase in `shared/types/frontend.ts` |
| DB columns | snake_case (`db/schema.sql`) |

## Adding features

1. Read `CODE_MAP.md` + relevant `docs/features/*.md`.
2. Schema first: add columns/tables to `db/schema.sql`, then mirror them in `shared/types/database.ts`.
3. Server: add a `server/api/db/...` handler using `getDb()` from `#server/utils/db`; transform via `server/transformers.ts`.
4. Client: page under `app/pages/`, reuse components; `$fetch` existing API style.
5. Permissions: check `profiles_club_rights` / composables (`useClubPermissions`, `useGetGlobalPermissions`) and `app/middleware/auth.global.ts` if the route must be auth-gated.
6. Update `CODE_MAP.md` and feature doc if the surface area changes.

## Modifying features

- Prefer smallest local change; match neighboring style.
- Keep transformers and frontend types in sync when fields change.
- Preserve `useState('club')` ownership: written in club parent `[clubname].vue` / `useUpdateClubData`.
- Do not delete or edit `.data/` (local database + uploaded pictures) unless asked.

## API & data

- Client: `$fetch('/api/db/...')` or `useFetch` (rare). Typing `$fetch<>` is encouraged for new calls.
- Server: `const db = await getDb()` then Kysely. Use `requireSessionUser(event)` for authenticated handlers.
- Array operators (`@>`, `&&`) need explicit `sql` templates — Kysely flattens array operands into a single parameter.
- Errors: prefer `createError({ statusCode, statusMessage })`. External BGG/Tesera often return `{ items: [], error }` with HTTP 200 — preserve that pattern.
- Connection/bootstrap: `server/utils/db/index.ts`. It uses `DATABASE_URL` when reachable, otherwise starts embedded PostgreSQL (UTF-8, port 5433, data in `.data/pg`).

## Error handling

- Server domain APIs: `throw createError(...)`.
- Avoid new string throws (`throw 'up3'`) — legacy only in schedules.
- Client: existing pages often ignore typed errors; for new UI, surface failures to the user (snackbar/dialog) consistently with the page you edit.

## Testing

No test runner. Do not add a full test stack unless asked. Manually verify: `npm run dev`, affected routes, and `npm run build` for production risk.

`npm run format:check` exists but the legacy tree is largely unformatted — do **not** run repo-wide `npm run format` unless asked.

## Commands

```bash
npm install
cp .env.dist .env   # fill values — see docs/env.md
npm run dev         # 0.0.0.0:80 (Telegram login needs this port)
npm run build
node .output/server/index.mjs
npm run preview
npm run db:create-user -- --email admin@example.com --password secret --name "Admin"
npm run format      # Prettier write
npm run format:check
```

The database and schema start automatically with the dev/prod server. Delete `.data/pg` to reset it.

## Do NOT

- Invent schema fields, RLS rules, or business rules not in `db/schema.sql` / code.
- Query Postgres from the browser, or advertise DB credentials to the client.
- Enable extra Telegram bots in `telegram-bots-starter` without explicit request.
- Commit `.env`, `creds.json`, `.data/`, or generated `i18n/locales/*.json`.
- Turn on `typescript.typeCheck` in nuxt.config without fixing known type issues.
- Mass-refactor i18n, gathering UI, or TG auth duplication without approval.
- Add Pinia or a second CSS framework without approval.
- Push to remote or force-push unless asked.
