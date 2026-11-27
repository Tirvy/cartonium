import { getDb } from '#server/utils/db';
import { getSessionUser } from '#server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event);
  if (!user?.id) {
    return [];
  }

  const db = await getDb();
  return db
    .selectFrom('profiles_club_rights')
    .selectAll()
    .where('profile_id', '=', user.id)
    .execute();
});
