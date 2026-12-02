import { z } from 'zod';
import { getDb } from '#server/utils/db';
import { requireSessionUser } from '#server/utils/auth';
import { isClubAdmin } from '#server/utils/authz';
import telegramNotify from '#server/utils/telegram-notify';
import { escapeMarkdownV2 } from '#server/utils/markdown';
import { env } from '#server/utils/env';
import { positiveIdSchema, readBodyAs } from '#server/utils/validation';

const removeSchema = z.object({
  gathering_id: positiveIdSchema,
});

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event);
  const body = await readBodyAs(event, removeSchema);

  const db = await getDb();
  const gathering = await db
    .selectFrom('gatherings')
    .selectAll()
    .where('id', '=', body.gathering_id)
    .executeTakeFirst();

  if (!gathering) {
    throw createError({ statusCode: 404, statusMessage: 'Gathering not found' });
  }

  const allowed =
    gathering.owner_id === user.id || (await isClubAdmin(db, user.id, gathering.club_id));
  if (!allowed) {
    throw createError({ statusCode: 403, statusMessage: 'Not allowed to remove this gathering' });
  }

  const guests = await db
    .selectFrom('gatherings_with_guests')
    .selectAll()
    .where('id', '=', body.gathering_id)
    .execute();

  await db.deleteFrom('gatherings_guests').where('gathering_id', '=', body.gathering_id).execute();
  await db.deleteFrom('gatherings').where('id', '=', body.gathering_id).execute();

  const notifications = guests
    .filter((item) => item.guests_number && item.guests_number >= 1)
    .map((item) => {
      const telegramId = Number((item.raw_user_meta_data as Record<string, unknown> | null)?.telegram_id);
      if (!Number.isFinite(telegramId) || telegramId <= 0) {
        return Promise.resolve();
      }

      return telegramNotify(event, {
        to: telegramId,
        bot_name: env.NUXT_PUBLIC_BOT_LOGIN,
        type: 'gathering-removed',
        why: 'gathering cancelled',
        what: getMessage(item),
      });
    });

  await Promise.allSettled(notifications);

  return [];
});

function getMessage(gatheringData: {
  gamebox: { title?: string } | null;
  own_name: string | null;
  start_date: Date | null;
}): string {
  let message = 'Gathering for ';
  message += `*${escapeMarkdownV2(gatheringData.gamebox?.title || gatheringData.own_name || 'Unknown game')}*`;

  if (gatheringData.start_date) {
    const date = new Date(gatheringData.start_date).toLocaleDateString();
    message += ' at ' + escapeMarkdownV2(date);
  }
  message += ':\n';
  message += 'has been *canceled*';
  return message;
}
