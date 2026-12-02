# AI maintainability notes

Remaining recommendations for future work. The authz/type-safety/tooling pass
below is already implemented.

## Implemented in the authz / type-safety pass

| Area | Change |
|------|--------|
| Server authorization | `server/utils/authz.ts`; all mutating routes now require session/club/global admin rights |
| Input validation | Zod helpers in `server/utils/validation.ts` used by mutating routes |
| Telegram auth | `auth_date` freshness check, `timingSafeEqual`, fail-closed token, no payload logging |
| Login | Async scrypt + in-memory rate limiting |
| Stored XSS | Club HTML is sanitized with DOMPurify before storage |
| Telegram messages | MarkdownV2 escaping + awaited sends |
| Permissions state | `useClubPermissions.ensure()` loads rights per user+club (Telegram login included) |
| Type safety | `#shared/types/frontend` imports, `typeCheck: true`, 0 `vue-tsc` errors |
| Tooling | ESLint, Vitest, `typecheck` script, GitHub Actions CI |
| Data integrity | FKs/checks/unique indexes; advisory-locked schema apply; `closeDb()` shutdown hook |
| Cleanup | Removed obsolete deployment files, dead stubs, global `$fetch` override, BGG XML dump comments |

## Done during the local-DB migration

| Was | Now |
|-----|-----|
| Telegram auth duplicated 4–5 ways | Single `server/utils/auth.ts` + `server/routes/auth/telegram-callback.ts` |
| Stale existence proxy `gamebox-check-exists.ts` | Deleted |
| Supabase generated types | Hand-written `shared/types/database.ts` |
| `@nuxtjs/supabase` auth/session/redirects | `nuxt-auth-utils` + `app/middleware/auth.global.ts` |
| Supabase Storage | Nitro `useStorage` fs driver + `/images/*` routes |

## Remaining — high impact

| Issue | Refs | Benefit |
|-------|------|---------|
| Gathering card mega-component | `app/components/pages/gatherings/table-item.vue` (~330 lines, 3 view templates; actions menu extracted) | Safer UI changes; less merge pain |
| Soft vs hard API errors | BGG/Tesera intentionally return `{error}` HTTP 200; bots still have a few string throws | Predictable client error handling |
| Schema/types drift | `db/schema.sql` vs `shared/types/database.ts` are maintained by hand | Add a codegen/check once the schema stabilizes |

## Remaining — type safety & structure

| Issue | Refs | Benefit |
|-------|------|---------|
| Untyped `$fetch` / `any` | older pages, BGG parser internals | Safer refactors over time |
| Guest list logic duplicated | `table.vue` vs `table-admin.vue` | One fetch/join pipeline |
| Hardcoded Russian vs `$t` | many gathering/settings forms | Real i18n coverage |
| Kysely array operators | `@>` / `&&` need explicit `sql` templates | Avoid malformed-array errors |

## Remaining — tooling

| Issue | Notes |
|-------|-------|
| Prettier not applied repo-wide | `npm run format:check` still reports legacy style diffs; do not mass-format unless approved |
| Test coverage is thin | Vitest currently covers pure helpers only; add transformer/API contract tests as time allows |
| Type generation | `shared/types/database.ts` can be generated with codegen once naming is standardized |

## Safe micro-improvements

1. Replace remaining string throws in bots with `Error`/`createError`.
2. Add `$fetch<T>` on changed client calls only.
3. Extract shared gathering guest logic when touching `table.vue` / `table-admin.vue`.
4. Generate `shared/types/database.ts` from `db/schema.sql` if the schema grows further.
