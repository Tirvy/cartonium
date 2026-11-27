import { getDb } from '#server/utils/db';

export default defineEventHandler(async (event): Promise<number[]> => {
  const query = getQuery(event);
  const clubId = query.clubid as string;
  const body = await readBody(event);
  const ids = (body.ids as unknown[])?.map(Number).filter((id) => Number.isFinite(id) && id > 0) || [];

  if (!clubId) {
    throw createError({ statusCode: 400, statusMessage: 'clubId required' });
  }
  if (!ids.length) {
    return [];
  }

  const db = await getDb();
  const data = await db
    .selectFrom('clubs_collections')
    .select('game_box_id')
    .where('club_id', '=', clubId)
    .where('game_box_id', 'in', ids)
    .execute();

  return data.map((item) => item.game_box_id);
});
