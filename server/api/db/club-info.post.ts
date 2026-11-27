import { getDb } from '#server/utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const clubId = body?.club_id as string;
  if (!clubId) {
    throw createError({ statusCode: 400, statusMessage: 'club_id is required' });
  }

  const db = await getDb();
  return db
    .insertInto('clubs_info')
    .values({
      club_id: clubId,
      text_html: String(body.text_html || ''),
      text_delta: body.text_delta ?? {},
    })
    .onConflict((oc) =>
      oc.column('club_id').doUpdateSet({
        text_html: String(body.text_html || ''),
        text_delta: body.text_delta ?? {},
      }),
    )
    .returningAll()
    .executeTakeFirst();
});
