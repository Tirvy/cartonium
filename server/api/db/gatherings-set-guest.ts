import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import telegramNotify from '#server/utils/telegram-notify';
import type { Database } from '#shared/types/database';

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBody(event);

  const gatheringId = Number(body?.gathering_id);
  const guestId = String(body?.guest_id || user.id);
  const guestsNumber = Number(body?.number);

  if (!gatheringId || Number.isNaN(guestsNumber) || guestsNumber < 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid guest payload' });
  }
  if (guestId !== user.id) {
    throw createError({ statusCode: 403, statusMessage: 'You can only change your own RSVP' });
  }

  const db = await getDb();

  const previousData = await db
    .selectFrom('gatherings_with_guests')
    .selectAll()
    .where('id', '=', gatheringId)
    .where('user_id', '=', guestId)
    .execute();

  const row = await db
    .insertInto('gatherings_guests')
    .values({
      gathering_id: gatheringId,
      user_id: guestId,
      guests_number: guestsNumber,
    })
    .onConflict((oc) =>
      oc.columns(['gathering_id', 'user_id']).doUpdateSet({ guests_number: guestsNumber }),
    )
    .returningAll()
    .executeTakeFirstOrThrow();

  if (previousData.length) {
    telegramNotify(event, {
      to: user.user_metadata.telegram_id as number,
      bot_name: process.env.NUXT_PUBLIC_BOT_LOGIN,
      type: 'gathering-player-change',
      why: 'because i can',
      what: createMessage(user, row, previousData),
    });
  }

  return { status: 'ok' };
});

function createMessage(
  user: { id: string; user_metadata: Record<string, any> },
  newData: Database['gatherings_guests'],
  previousData: Database['gatherings_with_guests'][],
) {
  let message = 'Gathering for ';

  const userPrevData = previousData.find((item) => item.user_id === user.id);
  const userPrevGuests = userPrevData?.guests_number;
  const userNewGuests = newData.guests_number;
  const gatheringData = previousData[0];

  const gamebox = gatheringData.gamebox;
  message += `*${gamebox?.title || gatheringData.own_name}*`;

  if (gatheringData.start_date) {
    const date = new Date(gatheringData.start_date).toLocaleDateString();
    message += ' at ' + date;
  }
  message += ':\n';

  let username = String(user.user_metadata.full_name || user.user_metadata.first_name || 'Guest');
  if (user.user_metadata.telegram_username) {
    username += ` @${user.user_metadata.telegram_username}`;
  }

  if (!userPrevData || !userPrevGuests) {
    message += `${username} joined`;
    if (userNewGuests > 1) {
      message += ` with ${userNewGuests - 1} guests`;
    }
  } else if (userNewGuests === 0) {
    message += `${username} left`;
  } else {
    message += `${username} has changed number of their guests from ${userPrevGuests - 1} to ${userNewGuests - 1}`;
  }
  return message;
}
