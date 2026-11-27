import { getDb } from '#server/utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const clubId = body?.club_id as string;
  if (!clubId) {
    throw createError({ statusCode: 400, statusMessage: 'club_id is required' });
  }

  const values = {
    club_id: clubId,
    title: String(body.title ?? ''),
    description: String(body.description ?? ''),
    people_max: Number(body.people_max ?? 32),
  };

  const db = await getDb();

  if (body.id) {
    const updated = await db
      .updateTable('tables')
      .set(values)
      .where('id', '=', Number(body.id))
      .returningAll()
      .executeTakeFirst();
    return updated ? [updated] : [];
  }

  const inserted = await db.insertInto('tables').values(values).returningAll().executeTakeFirst();
  return inserted ? [inserted] : [];
});
