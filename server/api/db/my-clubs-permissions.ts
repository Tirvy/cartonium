import { getDb } from '#server/utils/db';
import { getSessionUser } from '#server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event);
  const query = getQuery(event);
  const clubId = query.clubid as string;

  if (!user?.id || !clubId) {
    return [];
  }

  const db = await getDb();
  return db
    .selectFrom('profiles_club_rights')
    .selectAll()
    .where('profile_id', '=', user.id)
    .where('club_id', '=', clubId)
    .execute();
});
