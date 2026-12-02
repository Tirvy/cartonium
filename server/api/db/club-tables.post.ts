import { z } from 'zod';
import { requireClubAdmin } from '#server/utils/authz';
import { tablesFromDb } from '#server/transformers';
import { positiveIdSchema, readBodyAs, uuidSchema } from '#server/utils/validation';

const tableSchema = z.object({
  id: positiveIdSchema.optional(),
  club_id: uuidSchema,
  title: z.string().max(200).default(''),
  description: z.string().max(2000).default(''),
  people_max: z.coerce.number().int().min(1).max(1000).default(32),
});

export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, tableSchema);
  const { db } = await requireClubAdmin(event, body.club_id);

  const values = {
    club_id: body.club_id,
    title: body.title,
    description: body.description,
    people_max: body.people_max,
  };

  if (body.id) {
    const updated = await db
      .updateTable('tables')
      .set(values)
      .where('id', '=', body.id)
      .where('club_id', '=', body.club_id)
      .returningAll()
      .executeTakeFirst();

    if (!updated) {
      throw createError({ statusCode: 404, statusMessage: 'Table not found' });
    }
    return [tablesFromDb(updated)];
  }

  const inserted = await db.insertInto('tables').values(values).returningAll().executeTakeFirst();
  return inserted ? [tablesFromDb(inserted)] : [];
});
