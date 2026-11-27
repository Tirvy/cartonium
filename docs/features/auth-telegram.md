# Feature: Telegram / email auth

## What it does

Users authenticate primarily via Telegram Login Widget. The server verifies the widget HMAC, upserts the user + profile, and sets a sealed session cookie. Admins can also log in with email/password.

## Where it lives

| Layer | Paths |
|-------|-------|
| Widget UI | `app/components/common/telegramLoginButton.vue`, layouts |
| Email login UI | `app/components/common/login.vue` (email only) |
| Confirm | `app/pages/confirm.vue` (redirects when a session exists) |
| Route guard | `app/middleware/auth.global.ts` |
| Admin guard | `app/middleware/club-admin-reroute.global.ts` |
| Server route | `server/routes/auth/telegram-callback.ts` |
| APIs | `server/api/auth/login.post.ts`, `server/api/auth/logout.post.ts` |
| Utils | `server/utils/check-telegram-auth.ts`, `server/utils/auth.ts` |
| Client session | `useUserSession()` from `nuxt-auth-utils` |
| Config | `nuxt.config.ts` (`runtimeConfig.session`, **dev server port 80**) |

## Data flow (Telegram)

1. Widget redirects to `/auth/telegram-callback?next=...` with the Telegram payload.
2. `checkTelegramAuth` verifies the HMAC using `NUXT_BOT_TOKEN`.
3. `upsertTelegramUser` updates `users.raw_user_meta_data` and upserts `profiles`.
4. `setUserSession` writes the sealed `cartonium-session` cookie.
5. `sendRedirect` returns to a sanitized relative `next` path.

## Data flow (email/password)

1. `login.vue` POSTs `{ email, password }` to `/api/auth/login`.
2. The handler reads `users.password_hash` and verifies it with scrypt.
3. On success it sets the same session cookie.

Create users with:

```bash
npm run db:create-user -- --email admin@example.com --password secret --name "Admin"
```

## Business rules

- Dev must bind port **80** (`nuxt.config.ts` `devServer`) for Telegram widget domain rules.
- Protected routes: `/clubs/*/information/edit`, `/clubs/*/settings/*`, `/admin*` (see `auth.global.ts`); `/users/*` is excluded.
- `/admin*` is additionally gated by `club-admin-reroute.global.ts` + `useGetGlobalPermissions`.
- Sessions are stored in the browser as a sealed, `HttpOnly` cookie. In dev the `Secure` flag is disabled; in production it requires HTTPS (or set `NUXT_SESSION_COOKIE_SECURE=false`).

## Extend safely

- Keep one Telegram callback path; do not add another copy of the metadata mapping.
- Never log or commit bot tokens or session passwords.
