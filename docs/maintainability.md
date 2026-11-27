# AI maintainability notes

No large refactors were applied. Prioritized recommendations for future approved work.

## Done during the local-DB migration

| Was | Now |
|-----|-----|
| Telegram auth duplicated 4–5 ways | Single `server/utils/auth.ts` + `server/routes/auth/telegram-callback.ts` |
| Stale existence proxy `gamebox-check-exists.ts` | Deleted |
| Supabase generated types | Hand-written `shared/types/database.ts` |
| `@nuxtjs/supabase` auth/session/redirects | `nuxt-auth-utils` + `app/middleware/auth.global.ts` |
| Supabase Storage | Nitro `useStorage` fs driver + `/images/*` routes |

## P0 — High impact / confusion risk

| Issue | Refs | Benefit |
|-------|------|---------|
| Gathering card mega-component | `app/components/pages/gatherings/table-item.vue` (~430+ lines, 5 near-copy templates) | Safer UI changes; less merge pain |
| Soft vs hard API errors | BGG/Tesera return `{error}` HTTP 200; DB routes use `createError`; schedules `throw 'upN'` | Predictable client error handling |
| Kysely array operators | `@>` / `&&` flatten arrays into one parameter; use `sql` templates | Avoid malformed-array errors |
| Schema/types drift | `db/schema.sql` vs `shared/types/database.ts` are maintained by hand | Add a check or generate types if schema grows |

## P1 — Type safety & contracts

| Issue | Refs | Benefit |
|-------|------|---------|
| `typescript.typeCheck: false` | `nuxt.config.ts` | Catch regressions once legacy errors are fixed |
| Untyped `$fetch` / `any` | pages + `transformers.ts`, `bgg/get-gamebox.ts` | Safer refactors |
| Mixed import suffixes | `~/types/frontend` vs `.js` vs `#shared` | Consistent resolution for agents |
| `useConstants` / `useDebounce` weakly typed | `app/composables/*` | Clear contracts |

## P2 — Structure & consistency

| Issue | Refs | Benefit |
|-------|------|---------|
| API file naming inconsistent | some `.get.ts`/`.post.ts`, some bare (`schedule-list.ts`, `gatherings-set-guest.ts`) | Clearer Nitro method routing |
| Guest list logic duplicated | `table.vue` vs `table-admin.vue` | One fetch/join pipeline |
| Google Sheets client copied | luba vs blood-bowl `api-google-sheets.ts` | Shared auth helper for bots |
| Hardcoded Russian vs `$t` | many gathering/settings forms | Real i18n coverage |
| Dead/stub UI | `schedules/compare.vue`, empty `gamebox-adder` add | Less false leads for agents |
| Commented XML dump in BGG parser | `server/api/bgg/get-gamebox.ts` (~500 lines) | Faster navigation |

## P3 — Tooling (optional)

| Issue | Notes |
|-------|-------|
| No ESLint | Prettier-only today; add `@nuxt/eslint` only with team buy-in |
| No tests | Start with API contract tests for transformers + `gatherings-set-guest` if a suite is desired |
| Prettier not applied repo-wide | `npm run format:check` reports many pre-existing style diffs; do not mass-format unless approved |
| `public/privacy-policy.html` | Malformed closing `</p>` — ignored by Prettier; fix HTML separately |

## Safe micro-improvements (need approval per item)

1. Replace schedule `throw 'upN'` with `createError` when editing those files.
2. Add `$fetch<Type>` on new/changed client calls only.
3. Trim obsolete commented blocks in `bgg/get-gamebox.ts` when touching BGG.
4. Generate `shared/types/database.ts` from `db/schema.sql` (e.g. `kysely-codegen`) once the schema stabilizes.
