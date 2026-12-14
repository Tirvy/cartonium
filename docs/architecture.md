# Architecture

Cartonium (UI: Cartonis) is a Nuxt 4 universal app with Nitro server routes over a local PostgreSQL database, plus optional Telegram bots.

## High-level

```mermaid
flowchart TB
  subgraph client [Browser]
    Pages[app/pages]
    Comp[app/components]
    Comp --> Pages
    State["useState club / permissions"]
    Pages --> State
  end

  subgraph nitro [Nitro]
    API["server/api/*"]
    XF[server/transformers.ts]
    Utils[server/utils]
    DB["server/utils/db (pg + embedded PG)"]
    Auth["nuxt-auth-utils sessions"]
    Store["useStorage: .data/*"]
    API --> XF
    API --> Utils
    API --> DB
    API --> Auth
    API --> Store
  end

  subgraph external [External]
    PG[(PostgreSQL)]
    BGG[BoardGameGeek API]
    Tesera[Tesera API]
    TG[Telegram Bot API]
    Sheets[Google Sheets]
  end

  Pages -->|"$fetch /api/..."| API
  DB -->|"DATABASE_URL or embedded"| PG
  API --> BGG
  API --> Tesera
  Utils --> TG
  Bots[server/telegram-bots] --> TG
  Bots --> DB
  Bots --> Sheets
```

## Major subsystems

| Subsystem | Responsibility |
|-----------|----------------|
| Club shell | Load club by `url_name`, layout `in-da-club`, permissions |
| Gatherings | Create/list/RSVP sessions; guest counts; TG notify on change/cancel |
| Collection | Browse club games; multi-step add via Tesera/BGG + DB upsert |
| Settings | Club flags, tables CRUD, themes (partial), public HTML info |
| Schedules | User availability grids + history segments |
| Admin | Global gamebox catalog CRUD + picture download into local storage |
| Auth | Telegram Login (OIDC popup + JWKS-verified `id_token`) → session cookie; plus email/password |
| Bots | Club-schedule bot (enabled via `server/plugins/telegram-bots-starter.ts`) |

## Component relationships

- Club parent `app/pages/clubs/[clubname].vue` validates/loads club → `useState('club')`.
- Feature pages under that tree consume `club` and call `/api/db/*`.
- Gathering cards: `table-item.vue` emits join/leave/edit; parents (`table.vue`, list/`[id]`) POST `gatherings-set-guest`.
- Add-games wizard page orchestrates step components under `app/components/pages/add-games/`.

## Data flow

1. **Club load**: page middleware → `useUpdateClubData(clubname)` → `GET /api/db/club-data` → `clubFromDb` → `useState('club')`.
2. **Gatherings list**: `GET /api/db/gatherings` → `gatheringWithGuestsFromDb` → UI.
3. **RSVP**: POST `/api/db/gatherings-set-guest` → upsert `gatherings_guests` → `telegramNotify`.
4. **Add games**: titles → check exists / in club → Tesera+BGG search → verify → `gamebox-add` + `add-games-to-club`.
5. **Auth**: Telegram Login popup → `POST /auth/telegram` with `id_token` → JWKS verify → upsert `users`/`profiles` → sealed session cookie → client navigates to `next`.

## Database lifecycle

- `server/utils/db/index.ts` owns the connection.
- If `DATABASE_URL` is reachable, it is used.
- Otherwise an embedded PostgreSQL cluster is initialised in `.data/pg` (UTF-8) and started on port `5433`.
- `db/schema.sql` is idempotent and applied on startup (`DB_AUTO_MIGRATE`) under a Postgres advisory lock.
- Foreign keys/checks are added idempotently with `NOT VALID` so existing databases upgrade without a full scan.
- `closeDb()` stops the Kysely pool and embedded PostgreSQL on shutdown.
- In production the embedded package is loaded from the project's `node_modules` (Nitro trims native files from its bundle).

## State management

No Pinia. Shared keys:

- `club` — current club (parent writer)
- `clubPermissions` — `useClubPermissions` (loaded per user+club via `ensure()`)
- `clubPermissionsKey` — cache key for the above
- `lastGathering` / `lastGatheringName` — handoff after create

Also: `useUserSession()` (session user), cookie `theme`, cookie `redirect-path`, localStorage `gatherings-view`.

## Routing

- File-based under `app/pages/`.
- Notable: `/` landing; `POST /auth/telegram` login route; `/clubs/:clubname/*` club app; `/admin/*` global admin.
- Auth-required paths (see `app/middleware/auth.global.ts`): information edit, settings, admin. `/admin*` is additionally gated by `club-admin-reroute.global.ts` + `useGetGlobalPermissions`.

## API communication

- Prefixes: `/api/db`, `/api/bgg`, `/api/tesera`, `/api/common`, `/api/auth`.
- Catch-all `server/api/[...].ts` returns a JSON 404.
- Request bodies/queries are validated with zod (`server/utils/validation.ts`).
- Every mutating handler checks `requireSessionUser` / `requireClubAdmin` / `requireGlobalAdmin`.

## Server / client boundaries

| Client OK | Server only |
|-----------|-------------|
| `useUserSession()` (id, email, metadata) | All database queries |
| `$fetch` to Nitro | BGG/Tesera proxy + XML parse |
| UI state | Bot tokens, client secrets, Google creds, DB credentials |

## External dependencies

- **PostgreSQL**: local embedded server or external `DATABASE_URL`; Kysely query layer.
- **BGG / Tesera**: catalog enrichment; BGG calls serialized by `server/plugins/bgg-timeout.ts`.
- **Telegram**: login bot (`NUXT_PUBLIC_BOT_LOGIN` + `NUXT_PUBLIC_BOT_CLIENT_ID`), Bot API bot (`NUXT_BOT_TOKEN`), notify bots, club-schedule feature bot.
- **Google Sheets**: only the separate Luba quiz bot (standalone Rust project), outside the Nuxt app.
