# Data model

Sources of truth:

1. **Schema**: `db/schema.sql` (applied automatically on startup)
2. **DB types**: `shared/types/database.ts` (Kysely table/view interfaces)
3. **UI/domain types**: `shared/types/frontend.ts`
4. **Session user**: `shared/types/auth.ts`
5. **Mapping**: `server/transformers.ts`

Do not invent columns. Field lists below summarize what the schema/types expose.

## Entity relationship (app domain)

```mermaid
erDiagram
  clubs ||--o{ clubs_settings : has
  clubs ||--o{ clubs_info : has
  clubs ||--o{ clubs_collections : has
  clubs ||--o{ tables : has
  clubs ||--o{ gatherings : has
  gameboxes ||--o{ clubs_collections : in
  gatherings ||--o{ gatherings_guests : has
  gatherings }o--|| gameboxes : plays
  gatherings }o--o| tables : uses
  users ||--o| profiles : has
  users ||--o{ gatherings : owns
  profiles ||--o{ profiles_club_rights : has
  clubs ||--o{ profiles_club_rights : grants
  users ||--o{ user_schedules : owns
  user_schedules ||--o{ user_schedules_history : versions
```

## Tables (from `db/schema.sql`)

| Table | Role |
|-------|------|
| `users` | Auth identity: email, `password_hash`, `raw_user_meta_data` (Telegram id/username/avatar) |
| `gameboxes` | Global catalog (Tesera/BGG ids, titles, ratings, players, playtime) |
| `clubs` | Club identity (`title`, `url_name`) |
| `clubs_collections` | Club ↔ gamebox membership |
| `clubs_info` | Public/about HTML |
| `clubs_settings` | Themes, avatar, guest permissions, collection filter flags, reservation contacts |
| `gatherings` | Scheduled play (owner, club, table, gamebox, guest cap, comments, start) |
| `gatherings_guests` | RSVP rows (user + count) |
| `profiles` | App profile (telegram fields, `chat_id`, display name/avatar) |
| `profiles_club_rights` | `profile_id`, `club_id`, `relation_type` (e.g. `gamemaster`) |
| `tables` | Physical tables at a club |
| `telegram_chats` | Bot chat mappings |
| `telegram_bot_club_bindings` | Side-bot chat → club binding |
| `user_schedules` / `user_schedules_history` | Named calendars + boolean segment snapshots |

Referential integrity is enforced with foreign keys added in `db/schema.sql`
(`NOT VALID` for legacy rows). `profiles_club_rights` has a unique index on
`(profile_id, club_id, relation_type)`; `clubs_info.club_id` and `profiles.chat_id`
no longer carry incorrect defaults/NOT NULL constraints.

## Views

| View | Role |
|------|------|
| `users_raw_data` | `users.id` + `raw_user_meta_data` |
| `gameboxes_with_club_id` | Gameboxes + array of club ids |
| `gatherings_with_guests` | Gatherings joined with guests/profiles/gamebox/owner (date filtering is done by queries) |

Views are regular (non-materialized) views; there is no refresh step.

## Frontend types (camelCase)

Defined in `shared/types/frontend.ts`. Important shapes:

- `Club` — settings flattened onto club for UI (`guestCanGatherOwn`, `avatarUrl`, reservation fields, collection search flags, …)
- `GameBox` / `GameBoxWithClub` — catalog card data
- `Gathering` / `GatheringWithGuests` / `GatheringGuest` / `GatheringComputedValue`
- `Table`, `Schedule` / `ScheduleHistoryItem`
- `GameboxAddData`, `GameBoxSearchResult`, `GameBoxDataTesera`, `GameBoxDataBgg`
- `TelegramNotification` — `{ to, type, why, what, bot_name }` with `type`: `gathering-player-change` \| `gathering-removed`

## Auth identity bridge

Telegram Login → OIDC `id_token` verified against Telegram JWKS (`NUXT_PUBLIC_BOT_CLIENT_ID` audience) → upsert `users` row with synthetic email `{telegramId}@tgauth-happens.com` and metadata → upsert `profiles` → `nuxt-auth-utils` sealed session cookie (`cartonium-session`). Email/password users are created with `npm run db:create-user`.

## Storage

| Bucket / route | Files |
|----------------|-------|
| `gamebox-pics` | `.data/gamebox-pics/<gameboxId>` served at `/images/gamebox-pics/:id` |
| `club-avatars` | `.data/club-avatars/<clubName>` served at `/images/club-avatars/:name` |

Picture URL helper: `app/utils/gamebox-picture-get.ts` (local file if present, else Tesera `photoUrl`).
