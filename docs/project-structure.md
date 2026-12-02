# Project structure

Where things live and where to put new work. Path inventory: `CODE_MAP.md`.

## Root

| Path | Purpose |
|------|---------|
| `app/` | Nuxt app (pages, components, composables, layouts, middleware, plugins, utils) |
| `server/` | Nitro API, utils, plugins, tasks, telegram bots, transformers |
| `shared/types/` | Shared TS types (frontend domain, Kysely DB types, auth user) |
| `db/schema.sql` | Schema source of truth (applied on startup) |
| `scripts/` | `create-user.mjs` local user helper |
| `tests/` | Vitest unit tests for pure helpers |
| `i18n/locales/` | `translations.csv` (source); `*.json` generated/gitignored |
| `public/` | Static assets (e.g. `privacy-policy.html`, favicons) |
| `docs/` | Architecture and feature docs for humans/agents |
| `.data/` | Local Postgres cluster + uploaded pictures (gitignored) |
| `AGENTS.md` | Agent entrypoint instructions |
| `CODE_MAP.md` | Compact path→role map |
| `nuxt.config.ts` | Modules, i18n, session, Nitro storage, port 80 |
| `vuetify.config.ts` | Themes / component defaults |
| `.env.dist` | Env template (copy to `.env`) |

## `app/` guidance

| Put here | Examples |
|----------|----------|
| New club screen | `app/pages/clubs/[clubname]/<feature>/` |
| Reusable UI for a feature | `app/components/pages/<feature>/` |
| Cross-feature UI | `app/components/common/` or `app/components/` |
| Shared client logic | `app/composables/useX.ts` |
| Pure helpers / form rules | `app/utils/` |
| Route guards | `app/middleware/` (global `*.global.ts`) |
| Layout chrome | `app/layouts/` (`default`, `login`, `in-da-club`) |

**Existing feature homes**

- Gatherings: `app/pages/clubs/[clubname]/gatherings/` + `app/components/pages/gatherings/`
- Collection / add-games: `.../collection/` + `app/components/pages/add-games/`
- Settings / tables / themes: `.../settings/`
- Schedules: `.../profile/schedules/` + `app/components/pages/schedule/`
- Admin catalog: `app/pages/admin/`

## `server/` guidance

| Put here | Examples |
|----------|----------|
| Club/domain CRUD | `server/api/db/*.ts` |
| Session / login | `server/api/auth/`, `server/routes/auth/` |
| External game DBs | `server/api/bgg/`, `server/api/tesera/` |
| Picture upload | `server/api/common/`, `server/routes/images/` |
| DB pool + bootstrap | `server/utils/db/index.ts` |
| Row mappers | `server/transformers.ts` |
| Authz / validation / env | `server/utils/authz.ts`, `validation.ts`, `env.ts` |
| Session helpers / TG notify | `server/utils/` |
| Scheduled drain | `server/tasks/` |
| Side bots | `server/telegram-bots/<bot>/` |

Prefer `.get.ts` / `.post.ts` suffixes for new handlers.

## `shared/types/`

| File | Use |
|------|-----|
| `frontend.ts` | UI/domain interfaces (`GameBox`, `Club`, `Gathering`, …) |
| `database.ts` | `Database` Kysely interface + `Tables` helpers |
| `auth.ts` | Session user shape + club/global admin role constants |
| `creds.d.ts` | Declaration for the optional bots' `creds.json` |

Keep `database.ts` in sync with `db/schema.sql`.

## Where NOT to put things

- Do not add Pinia stores — use composables + `useState`.
- Do not put SQL in the client; use Nitro APIs.
- Do not edit generated `i18n/locales/*.json`; edit `translations.csv`.
- Do not start new top-level folders for features that belong under `app/pages/clubs/...`.
- Do not import `pg`/`kysely` into `app/`.
