import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import { scheduleFromDb } from '#server/transformers';
import type { Schedule } from '#shared/types/frontend';

export default defineEventHandler(async (event): Promise<Schedule[]> => {
  const user = await requireSessionUser(event);

  const db = await getDb();
  const schedules = await db
    .selectFrom('user_schedules')
    .selectAll()
    .where('owner_id', '=', user.id)
    .execute();

  return schedules.map(scheduleFromDb);
});
