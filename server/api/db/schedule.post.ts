import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBody(event);

  const db = await getDb();
  let scheduleId: number | null = body?.id ? Number(body.id) : null;

  if (scheduleId) {
    const owned = await db
      .selectFrom('user_schedules')
      .select('id')
      .where('id', '=', scheduleId)
      .where('owner_id', '=', user.id)
      .executeTakeFirst();

    if (!owned) {
      throw createError({ statusCode: 404, statusMessage: 'Schedule not found' });
    }

    if (body.title) {
      await db
        .updateTable('user_schedules')
        .set({ title: body.title })
        .where('id', '=', scheduleId)
        .execute();
    }
  } else {
    const created = await db
      .insertInto('user_schedules')
      .values({
        title: body.title || 'Schedule',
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
      start_date: body.startDate as string,
      segment_size: 60,
      segments: body.segments || [],
    })
    .execute();

  return scheduleId;
});
