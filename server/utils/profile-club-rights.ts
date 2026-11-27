import type { H3Event, EventHandlerRequest } from 'h3';
import { getDb } from './db';
import { getSessionUser } from './auth';

export default async function profileClubRights(event: H3Event<EventHandlerRequest>) {
  const user = await getSessionUser(event);
  if (!user?.id) {
    return [];
  }

  const db = await getDb();
  return db
    .selectFrom('profiles_club_rights')
    .select('club_id')
    .where('profile_id', '=', user.id)
    .execute();
}
