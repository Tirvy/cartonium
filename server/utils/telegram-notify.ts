import type { H3Event, EventHandlerRequest } from 'h3';
import type { TelegramNotification } from "#shared/types/frontend";
import sendTelegramMessage from "./send-telegram-message";

export default async function telegramNotify(
  _event: H3Event<EventHandlerRequest>,
  message: TelegramNotification,
): Promise<void> {
  try {
    await sendTelegramMessage(message);
  } catch (error) {
    console.error('[telegram-notify] failed to send message', error);
  }
}
