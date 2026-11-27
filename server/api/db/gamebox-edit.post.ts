import { getDb } from '#server/utils/db';
import { gameBoxToDb } from '#server/transformers';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const gamebox = body.gamebox;

  if (!gamebox?.id) {
    throw createError({ statusCode: 400, statusMessage: 'gamebox.id is required' });
  }

  const values = { ...gameBoxToDb(gamebox) } as Record<string, unknown>;
  delete values.id;

  const db = await getDb();
  return db
    .updateTable('gameboxes')
    .set(values as any)
    .where('id', '=', Number(gamebox.id))
    .returningAll()
    .execute();
});
