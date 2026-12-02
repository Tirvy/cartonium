import { TelegramBot } from 'typescript-telegram-bot-api';
import { env } from './env';

const botPublicToken = env.NUXT_BOT_TOKEN;
let botPublic = undefined;
if (botPublicToken) {
    botPublic = new TelegramBot({ botToken: botPublicToken });
    (async () => {
        try {
            console.log('\npublic bot initiated\n', await botPublic.getMe())
        } catch {
            console.error('\npublic bot failed to authenticate (check NUXT_BOT_TOKEN)\n')
        }
    })()
}

const botLoggerToken = env.NUXT_BOT_LOGER_TOKEN;
let botLogger = undefined;
if (botLoggerToken) {
    botLogger = new TelegramBot({ botToken: botLoggerToken });
    (async () => {
        try {
            console.log('\nlogger bot initiated\n', await botLogger.getMe())
        } catch {
            console.error('\nlogger bot failed to authenticate (check NUXT_BOT_LOGER_TOKEN)\n')
        }
    })()
}

export default {
    botPublic,
    botLogger
};