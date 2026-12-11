# Feature: Telegram / email auth

## What it does

Users authenticate from the app-bar **Sign in** dialog
(`commonSignInButton`), which offers Telegram or email/password. Telegram uses
the OIDC authorization-code flow with PKCE: the browser is redirected to
`oauth.telegram.org`, Telegram confirms the login, and the app exchanges the
returned code for a signed `id_token` server-side before opening a session.

The legacy HMAC widget (`telegram-widget.js` / `/auth/telegram-callback`) has been
removed.

## Where it lives

| Layer | Paths |
|-------|-------|
| Sign-in dialog | `app/components/common/signInButton.vue` (app bar) |
| Telegram button | `app/components/common/telegramLoginButton.vue` |
| Email login form | `app/components/common/login.vue` |
| Confirm | `app/pages/confirm.vue` (redirects when a session exists) |
| Route guard | `app/middleware/auth.global.ts` |
| Admin guard | `app/middleware/club-admin-reroute.global.ts` |
| Auth start | `server/routes/auth/telegram/start.get.ts` (`GET /auth/telegram/start`) |
| Auth callback | `server/routes/auth/telegram/callback.get.ts` (`GET /auth/telegram/callback`) |
| APIs | `server/api/auth/login.post.ts`, `server/api/auth/logout.post.ts` |
| Utils | `server/utils/telegram-login.ts`, `server/utils/telegram-login-flow.ts`, `server/utils/auth.ts` |
| Client session | `useUserSession()` from `nuxt-auth-utils` |
| Config | `runtimeConfig.public.botClientId`, `runtimeConfig.botClientSecret` |

## Data flow (Telegram)

1. The Telegram button links to `/auth/telegram/start?next=<path>` (full page
   navigation, so it works without popups).
2. The start route generates `state` + a PKCE verifier, stores them in
   short-lived HttpOnly cookies (10 min, scoped to `/auth/telegram`), and
   redirects to `https://oauth.telegram.org/auth` with
   `response_type=code`, `scope=openid profile telegram:bot_access`,
   `code_challenge` (S256) and the fixed `redirect_uri`
   (`/auth/telegram/callback`, derived from the request origin or
   `NUXT_TELEGRAM_REDIRECT_URI`).
3. Telegram confirms the login and redirects to
   `/auth/telegram/callback?code=...&state=...`.
4. The callback checks `state` against the cookie, exchanges the code at
   `https://oauth.telegram.org/token` (HTTP Basic `client_id:client_secret`,
   `code_verifier`), then verifies the returned `id_token` against Telegram's
   JWKS (`iss`, `aud`, `exp`, 15-minute `iat` window).
5. `upsertTelegramUser` updates `users.raw_user_meta_data` and upserts `profiles`.
6. `setUserSession` writes the sealed `cartonium-session` cookie; the callback
   redirects to the sanitized `next` path.

The client never sees the client secret or trusts user data from the browser.

## Data flow (email/password)

1. `login.vue` POSTs `{ email, password }` to `/api/auth/login`.
2. The handler reads `users.password_hash` and verifies it with scrypt.
3. On success it sets the same session cookie.

Create users with:

```bash
npm run db:create-user -- --email admin@example.com --password secret --name "Admin"
```

## Business rules

- `NUXT_PUBLIC_BOT_CLIENT_ID` and `NUXT_BOT_CLIENT_SECRET` are required; without
  them every Telegram login fails closed.
- In BotFather (`Bot Settings → Web Login`) register the site origin **and** the
  exact redirect URI, e.g. `https://example.com/auth/telegram/callback`. Telegram
  only accepts HTTPS origins; use an HTTPS tunnel for local development and
  register the tunnel host, not `localhost`.
- The callback URL defaults to the request origin; set
  `NUXT_TELEGRAM_REDIRECT_URI` to pin it when a TLS-terminating proxy makes the
  derived URL differ. It must match the BotFather entry exactly.
- `state` cookies are `HttpOnly`, `SameSite=Lax`, `Secure` in production, and
  cleared on every callback attempt.
- Protected routes: `/clubs/*/information/edit`, `/clubs/*/settings/*`, `/admin*`
  (see `auth.global.ts`); `/users/*` is excluded.
- `/admin*` is additionally gated by `club-admin-reroute.global.ts` +
  `useGetGlobalPermissions`.
- Sessions are stored in the browser as a sealed, `HttpOnly` cookie. In dev the
  `Secure` flag is disabled; in production it requires HTTPS (or set
  `NUXT_SESSION_COOKIE_SECURE=false`).

## Extend safely

- Keep one Telegram login path; do not add another copy of the metadata mapping.
- Never trust client-supplied user data — always verify the `id_token` server-side.
- Keep `state` + PKCE checks and the short cookie lifetime.
- Never log or commit bot tokens, client secrets, or session passwords.
