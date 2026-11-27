import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import { scheduleFromDb } from '#server/transformers';
import type { Schedule } from '#shared/types/frontend';

export default defineEventHandler(async (event): Promise<Schedule> => {
  const user = await requireSessionUser(event);
  const id = Number(getQuery(event).scheduleId);

  if (!id || isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid scheduleId' });
  }

  const db = await getDb();
  const schedule = await db
    .selectFrom('user_schedules')
    .selectAll()
    .where('owner_id', '=', user.id)
    .where('id', '=', id)
    .executeTakeFirst();

  if (!schedule) {
    throw createError({ statusCode: 404, statusMessage: 'Schedule not found' });
  }

  const history = await db
    .selectFrom('user_schedules_history')
    .selectAll()
    .where('schedule_id', '=', id)
    .orderBy('created_at', 'asc')
    .execute();

  return scheduleFromDb({ ...schedule, history });
});
