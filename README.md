# Cartonis - a site for your boardgame club to organize games and events

AI / contributor docs: [AGENTS.md](AGENTS.md) · [CODE_MAP.md](CODE_MAP.md) · [docs/](docs/) · env: [docs/env.md](docs/env.md)

## Setup

Install dependencies:

```bash
npm install
```

Copy the env template and fill in the Telegram values:

```bash
cp .env.dist .env
```

### Telegram login setup

Login uses Telegram's OIDC flow (authorization code + PKCE), not the legacy
HMAC widget. Telegram redirects back to `/auth/telegram/callback`.

1. Create a bot with [@BotFather](https://t.me/botfather) or reuse the existing one.
2. Open the BotFather mini app, pick the bot, then **Bot Settings → Web Login**
   (it may be labelled **Login Widget**).
3. Add **Allowed URLs** — the site origins, scheme included and no path:
   - `https://cartonis.example` — production origin
   - `https://<your-tunnel>.ngrok-free.app` — local development
     (Telegram only accepts HTTPS origins; `localhost` / `127.0.0.1` and plain
     `http://` are rejected)
4. Add the **redirect URI** exactly as the app will send it:
   `https://cartonis.example/auth/telegram/callback`
   For local development register the tunnel callback too, e.g.
   `https://<your-tunnel>.ngrok-free.app/auth/telegram/callback`.
   Default ports are dropped from the URL, so a dev server on `127.0.0.1:80`
   registers as `http://127.0.0.1/auth/telegram/callback` (no `:80`).
5. Switch the bot to **OpenID Connect** if BotFather shows that toggle. This is a
   one-way switch and permanently disables the legacy login widget for the bot.
6. Copy the **Client ID** (the bot's numeric id) into `NUXT_PUBLIC_BOT_CLIENT_ID`
   and the **Client Secret** into `NUXT_BOT_CLIENT_SECRET`.
7. Keep `NUXT_BOT_TOKEN` and `NUXT_PUBLIC_BOT_LOGIN`: the token is still used by
   the Bot API and the username by `t.me` links.

The callback URL is derived from the request origin, so open the site on the
same origin that you registered. Default ports are dropped (`127.0.0.1:80`
becomes `http://127.0.0.1`), and Telegram only trusts HTTPS origins — for local
development start a tunnel and browse through it, e.g.:

```bash
cloudflared tunnel --url http://localhost:80
```

Register `https://<tunnel>.trycloudflare.com` as the allowed origin **and**
`https://<tunnel>.trycloudflare.com/auth/telegram/callback` as the redirect URI.
If the app runs behind a proxy that terminates TLS, either make sure
`X-Forwarded-Proto`/`Host` reach the app or pin the callback explicitly:

```env
NUXT_TELEGRAM_REDIRECT_URI=https://<tunnel>.trycloudflare.com/auth/telegram/callback
```

A `redirect_uri required` error from Telegram means the exact callback URL is
not registered (or is not HTTPS).

Production must be HTTPS — Telegram only redirects to registered URLs.

### Database

No database server needs to be installed. On startup the app launches an
embedded PostgreSQL instance (data in `.data/pg`, port `5433`) and applies
`db/schema.sql` automatically.

To use an external PostgreSQL instead, set `DATABASE_URL` in `.env`. If the URL
is unreachable the app logs a warning and falls back to the embedded database.

Reset the local database by deleting `.data/pg` while the server is stopped.

### Database access

While the dev or production server is running, the embedded PostgreSQL instance
is reachable from the same machine:

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `5433` |
| Database | `cartonium` |
| User | `postgres` |
| Password | `postgres` |

Use any PostgreSQL client (DBeaver, HeidiSQL, pgAdmin, TablePlus, or a VS Code
database extension). The embedded server stops when the app stops, so start the
app first. If `DATABASE_URL` is set and reachable, connect to that database
instead—these defaults only apply to the embedded instance.

The app has no general database browser. Domain-specific admin screens live at
`/admin/gameboxes` and `/admin/gameboxes-pictures`.

Create an email/password user (for admin access or local testing):

```bash
npm run db:create-user -- --email admin@example.com --password secret --name "Admin"
```

## Development Server

Start the development server on `http://localhost:80` (use admin privileges on
Windows if needed):

```bash
npm run dev
```

The default host is `127.0.0.1`. To expose the dev server on the LAN, set
`NUXT_DEV_HOST=0.0.0.0` and optionally `NUXT_DEV_PORT`. Telegram login only
works on an origin registered in BotFather, so for local login testing expose
the dev server through an HTTPS tunnel and register the tunnel origin.

## Production

Build the application:

```bash
npm run build
node .output/server/index.mjs
```

Set `NUXT_SESSION_PASSWORD` (32+ characters) in production. The embedded
database expects `db/schema.sql` to be present next to the project root (run
from the project directory, as above).

Preview locally:

```bash
npm run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Checks

Before shipping a change run:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

`npm run build` also type-checks the project (`nuxt.config.ts` → `typescript.typeCheck: true`).

## i18n

Translations use nuxt-translation-manager. To edit/add translations edit file "i18n/locales/translations.csv". I'm using the vscode extension to do it easier.

To use translation texts in pages use

```
{{ $t('greet.hello_world') }}
```

```javascript
```

And remember! If you use translations inside `<script>` - make them computable so they change when user switches locale.
