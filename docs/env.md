# Environment variables

Copy `.env.dist` → `.env` and fill values. Never commit `.env` or `creds.json`.

## Required for core app

| Variable | Purpose |
|----------|---------|
| `NUXT_SESSION_PASSWORD` | Seals `nuxt-auth-utils` session cookies (32+ chars). `npm run dev` has a dev fallback. |
| `NUXT_BOT_TOKEN` | Telegram bot token for Login Widget HMAC + `botPublic` |
| `NUXT_PUBLIC_BOT_LOGIN` | Telegram bot username used by the login widget |

## Local PostgreSQL

Defaults are used when these are unset.

| Variable | Default | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | — | External PostgreSQL connection string. When unset/unreachable, embedded Postgres is started. |
| `DATABASE_SSL` | `false` | Set `true` to force SSL for an external database. |
| `PG_PORT` | `5433` | Embedded Postgres listen port |
| `PG_USER` / `PG_PASSWORD` | `postgres` / `postgres` | Embedded Postgres credentials |
| `PG_DATABASE` | `cartonium` | Database name |
| `PG_DATA_DIR` | `.data/pg` | Embedded data directory (relative to project root) |
| `DB_AUTO_MIGRATE` | `true` | Apply `db/schema.sql` on startup |

The embedded cluster is initialized as UTF-8. Delete `.data/pg` to reset it.

## Storage

| Path | Purpose |
|------|---------|
| `.data/gamebox-pics/` | BGG thumbnails uploaded by the admin catalog page |
| `.data/club-avatars/` | Club avatar images served by `/images/club-avatars/:name` |

Both are gitignored and served by Nitro routes under `/images/`.

## Optional / bots / Docker

| Variable | Purpose |
|----------|---------|
| `NUXT_BOT_LOGER_TOKEN` | Logger bot (Docker ARG; `telegram-bots.ts`) |
| `NUXT_BOT_BLOODBOWL_TOKEN` | Blood Bowl bot |
| `NUXT_BOT_BLOODBOWL_SPREADSHEET` | Sheet id for BB data |
| `NUXT_BOT_BLOODBOWL_LEAGUE` | Tourplay league id |
| `NUXT_BOT_LUBA_TOKEN` | Luba quiz bot |
| `NUXT_BOT_LUBA_SPREADSHEET` | Luba questions sheet |
| `NUXT_BOT_FLOODREADER_TOKEN` | Flood-reader bot (if enabled) |
| `NUXT_BOT_SCHEDULE_TOKEN` | Club-schedule bot (`/start`, `/schedule`) |
| `GOOGLE_CREDS_URL` | Docker build fetches Google creds |
| `NITRO_PORT` / `PORT` | Container listen port |

## Validation

No runtime schema validator (e.g. zod) is wired today. Missing TG secrets break login; a missing `NUXT_SESSION_PASSWORD` breaks sessions in production. Add validation only if explicitly requested.

## Local notes

- Dev server: `host: 0.0.0.0`, **port 80** (Telegram login).
- `$development` disables the session cookie `Secure` flag and provides a dev session password, so `http://localhost` and LAN dev work.
- Production over plain HTTP needs `NUXT_SESSION_COOKIE_SECURE=false`; prefer HTTPS.
