import { getDb } from '#server/utils/db';
import { clubFromDb } from '#server/transformers';

const baseSettings = {
  themes: {},
  avatar_url: '',
  guest_can_gather_own: false,
  guest_can_reserve: false,
};

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const clubname = query.clubname as string;

  const db = await getDb();
  const club = await db
    .selectFrom('clubs')
    .selectAll()
    .where('url_name', '=', clubname)
    .executeTakeFirst();

  if (!club) {
    throw createError({ statusCode: 404, statusMessage: 'Club not found' });
  }

  const settings = await db
    .selectFrom('clubs_settings')
    .selectAll()
    .where('club_id', '=', club.id)
    .executeTakeFirst();

  return clubFromDb(club, settings || baseSettings);
});
