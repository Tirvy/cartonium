import { z } from 'zod';
import { requireClubAdmin } from '#server/utils/authz';
import { sanitizeClubHtml } from '#server/utils/sanitize';
import { clubInfoFromDb } from '#server/transformers';
import { readBodyAs, uuidSchema } from '#server/utils/validation';

const infoSchema = z.object({
  club_id: uuidSchema,
  text_html: z.string().max(500_000).default(''),
  text_delta: z.record(z.string(), z.unknown()).default({}),
});

export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, infoSchema);
  const { db } = await requireClubAdmin(event, body.club_id);

  const safeHtml = sanitizeClubHtml(body.text_html);

  const row = await db
    .insertInto('clubs_info')
    .values({
      club_id: body.club_id,
      text_html: safeHtml,
      text_delta: body.text_delta,
    })
    .onConflict((oc) =>
      oc.column('club_id').doUpdateSet({
        text_html: safeHtml,
        text_delta: body.text_delta,
      }),
    )
    .returningAll()
    .executeTakeFirst();

  return row ? clubInfoFromDb(row) : null;
});
