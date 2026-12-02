import { TelegramBot } from 'typescript-telegram-bot-api';
import { env } from '#server/utils/env';

const botFloodReaderToken = env.NUXT_BOT_FLOODREADER_TOKEN;
let botFloodReader = undefined;
if (botFloodReaderToken) {
  botFloodReader = new TelegramBot({ botToken: botFloodReaderToken });
  (async () => {
    console.log('\nfloodreader bot initiated\n', await botFloodReader.getMe())
  })()
}

export default botFloodReader as TelegramBot