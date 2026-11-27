import { getDb } from '#server/utils/db';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const clubId = query.clubid as string;

  const db = await getDb();
  const data = await db
    .selectFrom('clubs_info')
    .selectAll()
    .where('club_id', '=', clubId)
    .executeTakeFirst();

  if (!data) {
    throw createError({ statusCode: 404, statusMessage: 'Club info not found' });
  }

  return data;
});
