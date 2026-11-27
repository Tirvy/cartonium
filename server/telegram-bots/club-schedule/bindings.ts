import { getDb } from '#server/utils/db';
import { BOT_NAME, type ClubBinding } from './types';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isClubId(value: string): boolean {
  return UUID_RE.test(value);
}

export async function getClubBinding(chatId: number): Promise<ClubBinding | null> {
  const db = await getDb();

  const binding = await db
    .selectFrom('telegram_bot_club_bindings')
    .select('club_id')
    .where('chat_id', '=', chatId)
    .where('bot_name', '=', BOT_NAME)
    .executeTakeFirst();

  if (!binding?.club_id) {
    return null;
  }

  const club = await db
    .selectFrom('clubs')
    .select(['id', 'title', 'url_name'])
    .where('id', '=', binding.club_id)
    .executeTakeFirst();

  if (!club) {
    return null;
  }

  return {
    chatId,
    clubId: club.id,
    clubTitle: club.title,
    clubUrlName: club.url_name,
  };
}

export async function setClubBinding(chatId: number, clubId: string): Promise<ClubBinding> {
  if (!isClubId(clubId)) {
    throw new Error('invalid_club_id');
  }

  const db = await getDb();
  const club = await db
    .selectFrom('clubs')
    .select(['id', 'title', 'url_name'])
    .where('id', '=', clubId)
    .executeTakeFirst();

  if (!club) {
    throw new Error('club_not_found');
  }

  await db
    .insertInto('telegram_bot_club_bindings')
    .values({
      chat_id: chatId,
      bot_name: BOT_NAME,
      club_id: club.id,
      updated_at: new Date(),
    })
    .onConflict((oc) =>
      oc.columns(['chat_id', 'bot_name']).doUpdateSet({
        club_id: club.id,
        updated_at: new Date(),
      }),
    )
    .execute();

  return {
    chatId,
    clubId: club.id,
    clubTitle: club.title,
    clubUrlName: club.url_name,
  };
}
