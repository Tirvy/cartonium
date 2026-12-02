import telegramBots from '#server/utils/telegram-bots'

export default async function sendTelegramMessage(message: TelegramNotification) {
    const bot = telegramBots.botPublic
    if (!bot) {
        return
    }

    await bot.sendMessage({
        chat_id: message.to,
        text: message.what,
        parse_mode: 'MarkdownV2'
    })
}
