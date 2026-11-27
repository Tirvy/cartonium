import { sql } from 'kysely';
import { getDb } from '#server/utils/db';
import { gameBoxFromDb } from '#server/transformers';

export default defineEventHandler(async (event): Promise<GameBox[]> => {
  const query = getQuery(event);
  const clubId = query.clubid as string;
  const search = (query.search as string) || '';
  const limit = Number(query.limit);

  const db = await getDb();
  let request = db
    .selectFrom('gameboxes_with_club_id')
    .selectAll()
    .where(sql<boolean>`${clubId} = ANY(club_id)`);

  if (search) {
    request = request.where('title', 'ilike', `%${search}%`);
  }

  request = request.orderBy('rating_bgg', 'desc');

  if (Number.isFinite(limit) && limit > 0) {
    request = request.limit(limit);
  }

  const data = await request.execute();
  return data.map(gameBoxFromDb);
});
