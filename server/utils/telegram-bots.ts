import { TelegramBot } from 'typescript-telegram-bot-api';

const botPublicToken = process.env.NUXT_BOT_TOKEN || '';
let botPublic = undefined;
if (botPublicToken) {
    botPublic = new TelegramBot({ botToken: botPublicToken });
    (async () => {
        try {
            console.log('\npublic bot initiated\n', await botPublic.getMe())
        } catch (error) {
            console.error('\npublic bot failed to authenticate (check NUXT_BOT_TOKEN)\n')
        }
    })()
}

const botLoggerToken = process.env.NUXT_BOT_LOGER_TOKEN || '';
let botLogger = undefined;
if (botLoggerToken) {
    botLogger = new TelegramBot({ botToken: botLoggerToken });
    (async () => {
        try {
            console.log('\nlogger bot initiated\n', await botLogger.getMe())
        } catch (error) {
            console.error('\nlogger bot failed to authenticate (check NUXT_BOT_LOGER_TOKEN)\n')
        }
    })()
}

export default {
    botPublic,
    botLogger
};