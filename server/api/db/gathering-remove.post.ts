import type { Kysely } from 'kysely';
import type { Database } from '#shared/types/database';
import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import telegramNotify from '#server/utils/telegram-notify';

async function canManageClub(db: Kysely<Database>, userId: string, clubId: string): Promise<boolean> {
  const right = await db
    .selectFrom('profiles_club_rights')
    .select('id')
    .where('profile_id', '=', userId)
    .where('club_id', '=', clubId)
    .where('relation_type', '=', 'gamemaster')
    .executeTakeFirst();
  return !!right;
}

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBody(event);
  const gatheringId = Number(body?.gathering_id);

  if (!gatheringId) {
    throw createError({ statusCode: 400, statusMessage: 'gathering_id is required' });
  }

  const db = await getDb();
  const gathering = await db
    .selectFrom('gatherings')
    .selectAll()
    .where('id', '=', gatheringId)
    .executeTakeFirst();

  if (!gathering) {
    throw createError({ statusCode: 404, statusMessage: 'Gathering not found' });
  }

  const allowed =
    gathering.owner_id === user.id || (await canManageClub(db, user.id, gathering.club_id));
  if (!allowed) {
    throw createError({ statusCode: 403, statusMessage: 'Not allowed to remove this gathering' });
  }

  const guests = await db
    .selectFrom('gatherings_with_guests')
    .selectAll()
    .where('id', '=', gatheringId)
    .execute();

  await db.deleteFrom('gatherings_guests').where('gathering_id', '=', gatheringId).execute();
  await db.deleteFrom('gatherings').where('id', '=', gatheringId).execute();

  guests.forEach((item) => {
    if (item.guests_number && item.guests_number >= 1) {
      telegramNotify(event, {
        to: user.user_metadata.telegram_id as number,
        bot_name: process.env.NUXT_PUBLIC_BOT_LOGIN,
        type: 'gathering-removed',
        why: 'because i can',
        what: getMessage(item),
      });
    }
  });

  return [];
});

function getMessage(gatheringData: Database['gatherings_with_guests']): string {
  let message = 'Gathering for ';
  const gamebox = gatheringData.gamebox;
  message += `*${gamebox?.title || gatheringData.own_name}*`;

  if (gatheringData.start_date) {
    const date = new Date(gatheringData.start_date).toLocaleDateString();
    message += ' at ' + date;
  }
  message += ':\n';
  message += 'has been *canceled*';
  return message;
}
