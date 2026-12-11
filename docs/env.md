# Environment variables

Copy `.env.dist` → `.env` and fill values. Never commit `.env` or `creds.json`.

## Required for core app

| Variable | Purpose |
|----------|---------|
| `NUXT_SESSION_PASSWORD` | Seals `nuxt-auth-utils` session cookies (32+ chars). `npm run dev` has a dev fallback. |
| `NUXT_BOT_TOKEN` | Telegram bot token for `botPublic` (Bot API access) |
| `NUXT_PUBLIC_BOT_LOGIN` | Telegram bot username used for `t.me` links and notifications |
| `NUXT_PUBLIC_BOT_CLIENT_ID` | Telegram Login (OIDC) Client ID from BotFather — verifies the `id_token` audience |
| `NUXT_BOT_CLIENT_SECRET` | Telegram OIDC client secret — used for the server-side code exchange |
| `NUXT_TELEGRAM_REDIRECT_URI` | Optional exact Telegram callback URL (defaults to `<request origin>/auth/telegram/callback`; set it behind a tunnel/proxy) |
| `NUXT_PUBLIC_DEFAULT_CLUB` | Club url name used for the post-login redirect (default `terra`) |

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

## Optional / bots

| Variable | Purpose |
|----------|---------|
| `NUXT_TELEGRAM_TECH_CHAT_ID` | Optional chat for Telegram login success/failure notices |
| `NUXT_BOT_LOGER_TOKEN` | Logger bot (`telegram-bots.ts`) |
| `NUXT_BOT_BLOODBOWL_TOKEN` | Blood Bowl bot |
| `NUXT_BOT_BLOODBOWL_SPREADSHEET` | Sheet id for BB data |
| `NUXT_BOT_BLOODBOWL_LEAGUE` | Tourplay league id |
| `NUXT_BOT_BLOODBOWL_SUPPORT_ID` | Blood Bowl support chat id |
| `NUXT_BOT_LUBA_TOKEN` | Luba quiz bot |
| `NUXT_BOT_LUBA_SPREADSHEET` | Luba questions sheet |
| `NUXT_BOT_FLOODREADER_TOKEN` | Flood-reader bot (if enabled) |
| `NUXT_BOT_SCHEDULE_TOKEN` | Club-schedule bot (`/start`, `/schedule`) |

The optional bots also need a gitignored `creds.json` service-account key for
Google Sheets.

## Validation

Server env is parsed with zod in `server/utils/env.ts`. Request bodies and
queries are validated with zod via `server/utils/validation.ts`. A missing
`NUXT_PUBLIC_BOT_CLIENT_ID` or `NUXT_BOT_CLIENT_SECRET` makes Telegram login
fail closed; a missing `NUXT_SESSION_PASSWORD` breaks sessions in production.

Telegram login also needs the site origin and the exact
`/auth/telegram/callback` URL registered in BotFather (`Bot Settings → Web
Login`); see the README.

## Local notes

- Dev server: `127.0.0.1:80` by default; override with `NUXT_DEV_HOST` / `NUXT_DEV_PORT`.
- `$development` disables the session cookie `Secure` flag and provides a dev session password, so `http://localhost` and LAN dev work.
- Production over plain HTTP needs `NUXT_SESSION_COOKIE_SECURE=false`; prefer HTTPS.
