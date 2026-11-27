import { getDb } from '#server/utils/db';
import { gatheringFromDb } from '#server/transformers';
import type { Gathering } from '#shared/types/frontend';

export default defineEventHandler(async (event): Promise<Gathering> => {
  const query = getQuery(event);
  const clubId = query.clubid as string;
  const gatheringId = query.gatheringid as string;

  if (isNaN(+gatheringId)) {
    throw createError({ statusCode: 400, statusMessage: 'Gathering ID must be a number' });
  }

  const db = await getDb();
  const data = await db
    .selectFrom('gatherings')
    .selectAll()
    .where('club_id', '=', clubId)
    .where('id', '=', Number(gatheringId))
    .executeTakeFirst();

  if (!data) {
    throw createError({ statusCode: 404, statusMessage: 'Gathering not found' });
  }

  return gatheringFromDb(data);
});
