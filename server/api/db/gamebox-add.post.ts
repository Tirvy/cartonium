import { getDb } from '#server/utils/db';
import { gameBoxToDb } from '#server/transformers';

export default defineEventHandler(async (event) => {
  const gameboxes = await readBody(event);

  if (!Array.isArray(gameboxes) || !gameboxes.length) {
    return [];
  }

  const rows = gameboxes.map((gamebox) => {
    const row = { ...gameBoxToDb(gamebox) } as Record<string, unknown>;
    if (row.id == null) {
      delete row.id;
    }
    return row;
  });

  const db = await getDb();
  return db
    .insertInto('gameboxes')
    .values(rows as any)
    .onConflict((oc) => oc.column('alias_tesera').doNothing())
    .returningAll()
    .execute();
});
