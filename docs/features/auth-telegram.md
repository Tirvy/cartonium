# Feature: Telegram / email auth

## What it does

Users authenticate from the app-bar **Sign in** dialog
(`commonSignInButton`), which offers Telegram or email/password. Telegram uses
the OIDC-based Login Widget (popup); the popup returns an `id_token` that the
server verifies against Telegram's public keys, then upserts the user + profile
and sets a sealed session cookie.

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
| Server route | `server/routes/auth/telegram.post.ts` (`POST /auth/telegram`) |
| APIs | `server/api/auth/login.post.ts`, `server/api/auth/logout.post.ts` |
| Utils | `server/utils/telegram-login.ts`, `server/utils/auth.ts` |
| Client session | `useUserSession()` from `nuxt-auth-utils` |
| Config | `nuxt.config.ts` (`runtimeConfig.public.botClientId`) |

## Data flow (Telegram)

1. The component loads `https://oauth.telegram.org/js/telegram-login.js` once.
2. A click calls `Telegram.Login.auth({ client_id, scope: ['profile', 'write'] })`
   synchronously (async work before it would trip popup blockers).
3. Telegram's popup confirms the login in the user's Telegram app and posts
   `{ id_token, user }` back to the opener.
4. The client POSTs only `{ id_token }` to `/auth/telegram`.
5. `verifyTelegramIdToken` checks the JWT against Telegram's JWKS
   (`https://oauth.telegram.org/.well-known/jwks.json`): signature, `iss`,
   `aud === client_id`, `exp`, and a 15-minute `iat` freshness window. Keys are
   cached for an hour and refetched once on an unknown `kid`.
6. `upsertTelegramUser` updates `users.raw_user_meta_data` and upserts `profiles`.
7. `setUserSession` writes the sealed `cartonium-session` cookie; the client then
   navigates to `next` (current route by default).

The `user` object returned by the popup is **not** trusted — claims come from the
verified token.

## Data flow (email/password)

1. `login.vue` POSTs `{ email, password }` to `/api/auth/login`.
2. The handler reads `users.password_hash` and verifies it with scrypt.
3. On success it sets the same session cookie.

Create users with:

```bash
npm run db:create-user -- --email admin@example.com --password secret --name "Admin"
```

## Business rules

- `NUXT_PUBLIC_BOT_CLIENT_ID` is required; without it every Telegram login is
  rejected.
- The site origin must be an **Allowed URL** in BotFather (`Bot Settings → Web
  Login`). Telegram usually rejects `localhost`; use an HTTPS tunnel for dev.
- `POST /auth/telegram` is rate limited per IP.
- Protected routes: `/clubs/*/information/edit`, `/clubs/*/settings/*`, `/admin*`
  (see `auth.global.ts`); `/users/*` is excluded.
- `/admin*` is additionally gated by `club-admin-reroute.global.ts` +
  `useGetGlobalPermissions`.
- Sessions are stored in the browser as a sealed, `HttpOnly` cookie. In dev the
  `Secure` flag is disabled; in production it requires HTTPS (or set
  `NUXT_SESSION_COOKIE_SECURE=false`).

## Extend safely

- Keep one Telegram login path; do not add another copy of the metadata mapping.
- Never trust client-supplied user data — verify the `id_token` server-side.
- Keep `Cross-Origin-Opener-Policy: same-origin-allow-popups` (see `nuxt.config.ts`
  `routeRules`); the popup needs it to post its result back.
- Never log or commit bot tokens, client secrets, or session passwords.
