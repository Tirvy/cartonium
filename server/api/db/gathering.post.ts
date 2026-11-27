import type { Kysely } from 'kysely';
import type { Database } from '#shared/types/database';
import { getDb } from '#server/utils/db';
import { gatheringFromDb } from '#server/transformers';
import { requireSessionUser } from '#server/utils/auth';

async function canManageClub(db: Kysely<Database>, userId: string, clubId: string): Promise<boolean> {
  const right = await db
    .selectFrom('profiles_club_rights')
    .select('id')
    .where('profile_id', '=', userId)
    .where('club_id', '=', clubId)
    .where('relation_type', '=', 'gamemaster')
    .executeTakeFirst();
  return !!right;
}

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBody(event);
  const db = await getDb();

  if (!body?.club_id) {
    throw createError({ statusCode: 400, statusMessage: 'club_id is required' });
  }

  const values = {
    club_id: body.club_id as string,
    start_date: body.start_date ? new Date(body.start_date) : null,
    gamebox_id: body.gamebox_id != null ? Number(body.gamebox_id) : null,
    comment_owner: body.comment_owner ?? '',
    guests_max: Number(body.guests_max) || 0,
    table_id: body.table_id != null ? Number(body.table_id) : null,
    comment_club: body.comment_club ?? '',
    own_name: body.own_name ?? null,
  };

  let row;

  if (body.id) {
    const existing = await db
      .selectFrom('gatherings')
      .selectAll()
      .where('id', '=', Number(body.id))
      .executeTakeFirst();

    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Gathering not found' });
    }

    const allowed =
      existing.owner_id === user.id || (await canManageClub(db, user.id, existing.club_id));
    if (!allowed) {
      throw createError({ statusCode: 403, statusMessage: 'Not allowed to edit this gathering' });
    }

    row = await db
      .updateTable('gatherings')
      .set(values)
      .where('id', '=', Number(body.id))
      .returningAll()
      .executeTakeFirstOrThrow();
  } else {
    row = await db
      .insertInto('gatherings')
      .values({ ...values, owner_id: user.id })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  if (row.owner_id === user.id) {
    const guestsNumber = (Number(body.with_host) || 0) + 1;
    await db
      .insertInto('gatherings_guests')
      .values({
        gathering_id: row.id,
        user_id: user.id,
        guests_number: guestsNumber,
      })
      .onConflict((oc) => oc.columns(['gathering_id', 'user_id']).doUpdateSet({ guests_number: guestsNumber }))
      .execute();
  }

  return gatheringFromDb(row);
});
