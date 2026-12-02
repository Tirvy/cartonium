import { sql } from 'kysely';
import { getDb } from '#server/utils/db';
import { gameBoxFromDb } from '#server/transformers';
import type { GameBoxWithClub } from '#shared/types/frontend';

const sortableColumns = new Set([
  'id',
  'title',
  'year',
  'rating_bgg',
  'rating_tesera',
  'players_min',
  'players_max',
  'playtime_min',
  'playtime_max',
  'playtime_avg',
]);

export default defineEventHandler(async (event): Promise<{ items: GameBoxWithClub[] }> => {
  const query = getQuery(event) as {
    page?: number;
    itemsPerPage?: number;
    sortBy?: { key: string; order: string };
    search?: string;
  };

  const db = await getDb();
  const pageSize = Number(query.itemsPerPage) || 25;

  let request = db.selectFrom('gameboxes_with_club_id').selectAll();

  if (query.search) {
    request = request.where(
      sql<boolean>`to_tsvector('simple', coalesce(title, '')) @@ websearch_to_tsquery('simple', ${query.search})`,
    );
  }

  if (query.page) {
    const page = Number(query.page) - 1;
    request = request.offset(page * pageSize).limit(pageSize);
  }

  if (query.sortBy?.key && sortableColumns.has(query.sortBy.key)) {
    request = request.orderBy(
      sql.ref(query.sortBy.key),
      query.sortBy.order === 'ascending' ? 'asc' : 'desc',
    );
  }

  const data = await request.execute();
  return { items: data.map(gameBoxFromDb) };
});
