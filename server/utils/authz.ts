import type { H3Event } from 'h3'
import type { Kysely } from 'kysely'
import type { Database } from '#shared/types/database'
import type { AuthUser } from '#shared/types/auth'
import { CLUB_ADMIN_ROLES, GLOBAL_ADMIN_ROLES } from '#shared/types/auth'
import { getDb } from './db'
import { requireSessionUser } from './auth'

export interface AuthzContext {
  user: AuthUser
  db: Kysely<Database>
}

export async function getClubRelation(
  db: Kysely<Database>,
  userId: string,
  clubId: string,
): Promise<string | null> {
  const row = await db
    .selectFrom('profiles_club_rights')
    .select('relation_type')
    .where('profile_id', '=', userId)
    .where('club_id', '=', clubId)
    .executeTakeFirst()

  return row?.relation_type ?? null
}

export async function isClubAdmin(
  db: Kysely<Database>,
  userId: string,
  clubId: string,
): Promise<boolean> {
  const relation = await getClubRelation(db, userId, clubId)
  return relation !== null && (CLUB_ADMIN_ROLES as readonly string[]).includes(relation)
}

export async function isGlobalAdmin(
  db: Kysely<Database>,
  userId: string,
): Promise<boolean> {
  const row = await db
    .selectFrom('profiles_club_rights')
    .select('id')
    .where('profile_id', '=', userId)
    .where('relation_type', 'in', [...GLOBAL_ADMIN_ROLES])
    .executeTakeFirst()

  return !!row
}

export async function requireClubAdmin(
  event: H3Event,
  clubId: string,
): Promise<AuthzContext> {
  const user = await requireSessionUser(event)
  const db = await getDb()
  const club = await db
    .selectFrom('clubs')
    .select('id')
    .where('id', '=', clubId)
    .executeTakeFirst()

  if (!club) {
    throw createError({ statusCode: 404, statusMessage: 'Club not found' })
  }

  if (!(await isClubAdmin(db, user.id, clubId))) {
    throw createError({ statusCode: 403, statusMessage: 'Club admin rights required' })
  }

  return { user, db }
}

export async function requireGlobalAdmin(event: H3Event): Promise<AuthzContext> {
  const user = await requireSessionUser(event)
  const db = await getDb()

  if (!(await isGlobalAdmin(db, user.id))) {
    throw createError({ statusCode: 403, statusMessage: 'Global admin rights required' })
  }

  return { user, db }
}

export async function canCreateGathering(
  db: Kysely<Database>,
  userId: string,
  clubId: string,
): Promise<boolean> {
  if (await isClubAdmin(db, userId, clubId)) {
    return true
  }

  const settings = await db
    .selectFrom('clubs_settings')
    .select('guest_can_gather_own')
    .where('club_id', '=', clubId)
    .executeTakeFirst()

  return !!settings?.guest_can_gather_own
}

export async function assertTableBelongsToClub(
  db: Kysely<Database>,
  tableId: number,
  clubId: string,
): Promise<void> {
  const table = await db
    .selectFrom('tables')
    .select('id')
    .where('id', '=', tableId)
    .where('club_id', '=', clubId)
    .executeTakeFirst()

  if (!table) {
    throw createError({ statusCode: 400, statusMessage: 'Table does not belong to this club' })
  }
}

export async function assertGameboxExists(
  db: Kysely<Database>,
  gameboxId: number,
): Promise<void> {
  const gamebox = await db
    .selectFrom('gameboxes')
    .select('id')
    .where('id', '=', gameboxId)
    .executeTakeFirst()

  if (!gamebox) {
    throw createError({ statusCode: 400, statusMessage: 'Gamebox not found' })
  }
}
