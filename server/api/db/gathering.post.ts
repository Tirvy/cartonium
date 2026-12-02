import { z } from 'zod';
import { getDb } from '#server/utils/db';
import { gatheringFromDb } from '#server/transformers';
import { requireSessionUser } from '#server/utils/auth';
import {
  assertGameboxExists,
  assertTableBelongsToClub,
  canCreateGathering,
  isClubAdmin,
} from '#server/utils/authz';
import { positiveIdSchema, readBodyAs, uuidSchema } from '#server/utils/validation';

const dateString = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: 'Invalid date',
});

const gatheringSchema = z.object({
  id: positiveIdSchema.optional(),
  club_id: uuidSchema,
  start_date: dateString.nullable().optional(),
  gamebox_id: z.coerce.number().int().positive().nullable().optional(),
  comment_owner: z.string().max(5000).optional(),
  guests_max: z.coerce.number().int().min(1).max(1000),
  table_id: z.coerce.number().int().positive().nullable().optional(),
  comment_club: z.string().max(5000).optional(),
  own_name: z.string().max(200).nullable().optional(),
  with_host: z.coerce.number().int().min(0).max(1000).optional(),
});

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBodyAs(event, gatheringSchema);
  const db = await getDb();

  if (body.id) {
    const existing = await db
      .selectFrom('gatherings')
      .selectAll()
      .where('id', '=', body.id)
      .executeTakeFirst();

    if (!existing) {
      throw createError({ statusCode: 404, statusMessage: 'Gathering not found' });
    }

    const allowed =
      existing.owner_id === user.id || (await isClubAdmin(db, user.id, existing.club_id));
    if (!allowed) {
      throw createError({ statusCode: 403, statusMessage: 'Not allowed to edit this gathering' });
    }

    if (body.table_id != null) {
      await assertTableBelongsToClub(db, body.table_id, existing.club_id);
    }
    if (body.gamebox_id != null) {
      await assertGameboxExists(db, body.gamebox_id);
    }

    const updated = await db
      .updateTable('gatherings')
      .set({
        start_date: body.start_date ? new Date(body.start_date) : null,
        gamebox_id: body.gamebox_id ?? null,
        comment_owner: body.comment_owner ?? '',
        guests_max: body.guests_max,
        table_id: body.table_id ?? null,
        comment_club: body.comment_club ?? '',
        own_name: body.own_name ?? null,
      })
      .where('id', '=', body.id)
      .returningAll()
      .executeTakeFirstOrThrow();

    return gatheringFromDb(updated);
  }

  const club = await db
    .selectFrom('clubs')
    .select('id')
    .where('id', '=', body.club_id)
    .executeTakeFirst();

  if (!club) {
    throw createError({ statusCode: 404, statusMessage: 'Club not found' });
  }

  if (!(await canCreateGathering(db, user.id, body.club_id))) {
    throw createError({
      statusCode: 403,
      statusMessage: 'This club does not allow guests to create gatherings',
    });
  }

  if (body.table_id != null) {
    await assertTableBelongsToClub(db, body.table_id, body.club_id);
  }
  if (body.gamebox_id != null) {
    await assertGameboxExists(db, body.gamebox_id);
  }

  const row = await db
    .insertInto('gatherings')
    .values({
      club_id: body.club_id,
      start_date: body.start_date ? new Date(body.start_date) : null,
      gamebox_id: body.gamebox_id ?? null,
      comment_owner: body.comment_owner ?? '',
      guests_max: body.guests_max,
      table_id: body.table_id ?? null,
      comment_club: body.comment_club ?? '',
      own_name: body.own_name ?? null,
      owner_id: user.id,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  const guestsNumber = (body.with_host ?? 0) + 1;
  if (guestsNumber <= body.guests_max) {
    await db
      .insertInto('gatherings_guests')
      .values({
        gathering_id: row.id,
        user_id: user.id,
        guests_number: guestsNumber,
      })
      .onConflict((oc) =>
        oc.columns(['gathering_id', 'user_id']).doUpdateSet({ guests_number: guestsNumber }),
      )
      .execute();
  }

  return gatheringFromDb(row);
});
