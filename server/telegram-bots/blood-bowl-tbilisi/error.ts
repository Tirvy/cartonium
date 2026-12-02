import botBloodBowl from './blood-bowl-predicter';
import { env } from '#server/utils/env';

export default async function sendBloodBowlError(chatId: number, message: string) {
    if (!botBloodBowl) {
        return;
    }

    await botBloodBowl.sendMessage({
        chat_id: chatId,
        text: message,
    });

    const techSupportChatId = Number(env.NUXT_BOT_BLOODBOWL_SUPPORT_ID);
    if (Number.isFinite(techSupportChatId) && techSupportChatId > 0) {
        await botBloodBowl.sendMessage({
            chat_id: techSupportChatId,
            text: message + '\n by ' + chatId,
            disable_notification: true,
        });
    }
}