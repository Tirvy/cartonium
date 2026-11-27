import { getDb } from '#server/utils/db';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const clubId = query.clubid as string;
  const body = await readBody(event);
  const gameBoxIds =
    (body.gameBoxIds as unknown[])
      ?.map(Number)
      .filter((id) => Number.isFinite(id) && id > 0) || [];

  if (!clubId) {
    throw createError({ statusCode: 400, statusMessage: 'clubId required' });
  }
  if (!gameBoxIds.length) {
    return { ok: true, added: 0 };
  }

  const db = await getDb();
  const data = await db
    .insertInto('clubs_collections')
    .values(gameBoxIds.map((gameBoxId) => ({ game_box_id: gameBoxId, club_id: clubId })))
    .onConflict((oc) => oc.columns(['game_box_id', 'club_id']).doNothing())
    .returning('game_box_id')
    .execute();

  return { ok: true, added: data.length };
});
