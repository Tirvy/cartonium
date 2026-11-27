import { getDb } from '~~/server/utils/db';

export default defineEventHandler(async () => {
  const db = await getDb();
  // `now()` is enough to prove the connection works.
  const result = await db.selectFrom('clubs').select(({ fn }) => fn.countAll<string>().as('count')).executeTakeFirst();
  return { ok: true, clubs: Number(result?.count || 0) };
});
