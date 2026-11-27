import { getDb } from '#server/utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const clubId = body?.club_id as string;
  if (!clubId) {
    throw createError({ statusCode: 400, statusMessage: 'club_id is required' });
  }

  const values = {
    club_id: clubId,
    reservation_links: body.reservation_links ?? [],
    reservation_phones: body.reservation_phones ?? [],
    gathering_warning: body.gathering_warning ?? '',
    guest_can_gather_own: !!body.guest_can_gather_own,
    guest_can_reserve: !!body.guest_can_reserve,
    themes: body.themes ?? {},
    avatar_url: body.avatar_url ?? '',
    collection_search_rating: body.collection_search_rating ?? true,
    collection_search_players: body.collection_search_players ?? true,
    collection_search_duration: body.collection_search_duration ?? true,
  };

  const db = await getDb();
  return db
    .insertInto('clubs_settings')
    .values(values)
    .onConflict((oc) => oc.column('club_id').doUpdateSet(values))
    .returningAll()
    .executeTakeFirstOrThrow();
});
