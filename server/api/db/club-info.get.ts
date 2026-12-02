import { z } from 'zod';
import { getDb } from '#server/utils/db';
import { clubInfoFromDb } from '#server/transformers';
import { sanitizeClubHtml } from '#server/utils/sanitize';
import { getQueryAs, uuidSchema } from '#server/utils/validation';

const querySchema = z.object({
  clubid: uuidSchema,
});

export default defineEventHandler(async (event) => {
  const { clubid } = getQueryAs(event, querySchema);

  const db = await getDb();
  const data = await db
    .selectFrom('clubs_info')
    .selectAll()
    .where('club_id', '=', clubid)
    .executeTakeFirst();

  if (!data) {
    throw createError({ statusCode: 404, statusMessage: 'Club info not found' });
  }

  const info = clubInfoFromDb(data);
  return { ...info, textHtml: sanitizeClubHtml(info.textHtml) };
});
