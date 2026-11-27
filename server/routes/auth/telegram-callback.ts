import telegramBots from '#server/utils/telegram-bots';
import { saveSession, upsertTelegramUser } from '#server/utils/auth';

const techChatId = 327078611;

function safeNext(next: unknown): string {
  const value = typeof next === 'string' && next ? next : '/';
  if (!value.startsWith('/') || value.startsWith('//')) {
    return '/';
  }
  return value;
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const tgData = query as unknown as TelegramLoginPayload;
  const authed = checkTelegramAuth(tgData);

  telegramBots.botLogger?.sendMessage({
    chat_id: techChatId,
    text: `login attempt with tgData:\n${JSON.stringify(tgData)}`,
  });

  if (!authed) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Not authed',
    });
  }

  const user = await upsertTelegramUser(tgData);
  await saveSession(event, user);

  telegramBots.botLogger?.sendMessage({
    chat_id: techChatId,
    text: `login of ${tgData.id}${tgData.username ? ' - @' + tgData.username : ''} is successfull`,
  });

  await sendRedirect(event, safeNext(query.next));
});
