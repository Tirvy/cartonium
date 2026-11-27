import { getDb } from '#server/utils/db';
import { tablesFromDb } from '#server/transformers';

export default defineEventHandler(async (event): Promise<Table[]> => {
  const query = getQuery(event);
  const clubId = query.clubid as string;

  if (!clubId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing clubid' });
  }

  const db = await getDb();
  const data = await db
    .selectFrom('tables')
    .selectAll()
    .where('club_id', '=', clubId)
    .execute();

  return data.map(tablesFromDb);
});
