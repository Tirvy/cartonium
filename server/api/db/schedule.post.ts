import { z } from 'zod';
import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import { positiveIdSchema, readBodyAs } from '#server/utils/validation';

const scheduleSchema = z.object({
  id: positiveIdSchema.optional(),
  title: z.string().trim().min(1).max(200).default('Schedule'),
  startDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Invalid startDate',
  }),
  segmentSize: z.coerce.number().int().min(15).max(120).default(30),
  segments: z.array(z.boolean()).max(10_000).default([]),
});

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBodyAs(event, scheduleSchema);

  const db = await getDb();
  let scheduleId: number;

  if (body.id) {
    const owned = await db
      .selectFrom('user_schedules')
      .select('id')
      .where('id', '=', body.id)
      .where('owner_id', '=', user.id)
      .executeTakeFirst();

    if (!owned) {
      throw createError({ statusCode: 404, statusMessage: 'Schedule not found' });
    }

    scheduleId = body.id;
    await db
      .updateTable('user_schedules')
      .set({ title: body.title })
      .where('id', '=', scheduleId)
      .execute();
  } else {
    const created = await db
      .insertInto('user_schedules')
      .values({
        title: body.title,
        archive: false,
        visibility: 'hidden',
        owner_id: user.id,
      })
      .returning('id')
      .executeTakeFirstOrThrow();
    scheduleId = created.id;
  }

  await db
    .insertInto('user_schedules_history')
    .values({
      schedule_id: scheduleId,
      start_date: new Date(body.startDate).toISOString().slice(0, 10),
      segment_size: body.segmentSize,
      segments: body.segments,
    })
    .execute();

  return scheduleId;
});
