import { z } from 'zod';
import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import telegramNotify from '#server/utils/telegram-notify';
import { escapeMarkdownV2 } from '#server/utils/markdown';
import { env } from '#server/utils/env';
import { positiveIdSchema, readBodyAs } from '#server/utils/validation';

const guestSchema = z.object({
  gathering_id: positiveIdSchema,
  guest_id: z.string().uuid().optional(),
  number: z.coerce.number().int().min(0).max(1000),
});

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBodyAs(event, guestSchema);

  if (body.guest_id && body.guest_id !== user.id) {
    throw createError({ statusCode: 403, statusMessage: 'You can only change your own RSVP' });
  }

  const db = await getDb();

  const gathering = await db
    .selectFrom('gatherings')
    .select(['id', 'guests_max'])
    .where('id', '=', body.gathering_id)
    .executeTakeFirst();

  if (!gathering) {
    throw createError({ statusCode: 404, statusMessage: 'Gathering not found' });
  }

  const previous = await db
    .selectFrom('gatherings_guests')
    .select('guests_number')
    .where('gathering_id', '=', body.gathering_id)
    .where('user_id', '=', user.id)
    .executeTakeFirst();

  if (body.number > 0) {
    const occupied = await db
      .selectFrom('gatherings_guests')
      .select(({ fn }) => fn.sum<number>('guests_number').as('total'))
      .where('gathering_id', '=', body.gathering_id)
      .where('user_id', '!=', user.id)
      .executeTakeFirst();

    const occupiedByOthers = Number(occupied?.total ?? 0);
    if (occupiedByOthers + body.number > gathering.guests_max) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Not enough free slots for this RSVP',
      });
    }
  }

  await db
    .insertInto('gatherings_guests')
    .values({
      gathering_id: body.gathering_id,
      user_id: user.id,
      guests_number: body.number,
    })
    .onConflict((oc) =>
      oc.columns(['gathering_id', 'user_id']).doUpdateSet({ guests_number: body.number }),
    )
    .execute();

  if ((previous?.guests_number ?? 0) !== body.number) {
    const rows = await db
      .selectFrom('gatherings_with_guests')
      .selectAll()
      .where('id', '=', body.gathering_id)
      .execute();

    const gatheringData = rows[0];
    const telegramId = Number(user.user_metadata.telegram_id);
    if (gatheringData && Number.isFinite(telegramId) && telegramId > 0) {
      await telegramNotify(event, {
        to: telegramId,
        bot_name: env.NUXT_PUBLIC_BOT_LOGIN,
        type: 'gathering-player-change',
        why: 'rsvp changed',
        what: createMessage(
          user,
          body.number,
          previous?.guests_number ?? 0,
          gatheringData.gamebox?.title || gatheringData.own_name,
          gatheringData.start_date,
        ),
      });
    }
  }

  return { status: 'ok' };
});

function createMessage(
  user: { id: string; user_metadata: Record<string, any> },
  newGuests: number,
  previousGuests: number,
  title: string | null | undefined,
  startDate: Date | null | undefined,
) {
  let message = 'Gathering for ';
  message += `*${escapeMarkdownV2(title || 'Unknown game')}*`;

  if (startDate) {
    const date = new Date(startDate).toLocaleDateString();
    message += ' at ' + escapeMarkdownV2(date);
  }
  message += ':\n';

  let username = String(user.user_metadata.full_name || user.user_metadata.first_name || 'Guest');
  username = escapeMarkdownV2(username);
  if (user.user_metadata.telegram_username) {
    username += ` @${escapeMarkdownV2(user.user_metadata.telegram_username)}`;
  }

  if (newGuests === 0) {
    message += `${username} left`;
  } else if (previousGuests === 0) {
    message += `${username} joined`;
    if (newGuests > 1) {
      message += ` with ${newGuests - 1} guests`;
    }
  } else {
    message += `${username} has changed number of their guests from ${previousGuests - 1} to ${newGuests - 1}`;
  }
  return message;
}
