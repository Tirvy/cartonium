# Feature: Optional Telegram bots

## What it does

Side bots (not the main club app notify bot) live under `server/telegram-bots/`. The Nitro plugin `server/plugins/telegram-bots-starter.ts` starts bots that are registered there (currently `club-schedule` when `NUXT_BOT_SCHEDULE_TOKEN` is set).

## Bots

| Bot | Role | Key deps |
|-----|------|----------|
| `club-schedule` | Club gatherings list via Telegram | Local DB (`getDb`), `NUXT_BOT_SCHEDULE_TOKEN` |

### club-schedule

Commands:

- `/start <club_id>` — bind this Telegram chat to a club (UUID). Persisted in `telegram_bot_club_bindings`.
- `/schedule` — short list of upcoming gatherings for the bound club (same window as the guest gatherings table).

Shared notify/login bots use `NUXT_BOT_TOKEN` / `NUXT_BOT_LOGER_TOKEN` via `server/utils/telegram-bots.ts`.

## Extend safely

- Do not enable additional bots in the starter plugin without an explicit request and env/credentials review.
- Keep bot code isolated from club domain APIs unless intentionally integrating.

The former Blood Bowl, Luba, and flood-reader bots were removed from this app.
Luba is now a separate Rust project outside this repository, with its own README.
