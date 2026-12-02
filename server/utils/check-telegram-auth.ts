import crypto from 'node:crypto'
import { env } from './env'

/** Telegram login payloads older than this are rejected (replay protection). */
const MAX_AUTH_AGE_SECONDS = 24 * 60 * 60

export default function (tgData: TelegramLoginPayload): boolean {
    const botToken = env.NUXT_BOT_TOKEN
    if (!botToken) {
        // Fail closed: an empty token would make the HMAC predictable.
        return false
    }

    const id = Number(tgData?.id)
    const authDate = Number(tgData?.auth_date)
    const providedHash = typeof tgData?.hash === 'string' ? tgData.hash : ''

    if (!Number.isFinite(id) || id <= 0 || !Number.isFinite(authDate) || !providedHash) {
        return false
    }

    if (Math.abs(Date.now() / 1000 - authDate) > MAX_AUTH_AGE_SECONDS) {
        return false
    }

    const checkString = hashedKeys
        .filter(key => (tgData as any)[key] !== undefined && (tgData as any)[key] !== null)
        .map(key => `${key}=${(tgData as any)[key]}`)
        .join('\n')
    const secretKey = crypto.createHash('sha256').update(botToken).digest()
    const hash = crypto.createHmac('sha256', secretKey).update(checkString).digest('hex')

    if (!/^[a-f0-9]{64}$/i.test(providedHash)) {
        return false
    }

    const expected = Buffer.from(hash, 'hex')
    const actual = Buffer.from(providedHash, 'hex')
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual)
}

// todo: make a single source of truth somehow
export interface TelegramLoginPayload {
    id: number;
    hash: string;
    auth_date: string;
    first_name?: string;
    last_name?: string;
    username?: string;
    photo_url?: string;
}

const telegramKeys = ['id', 'auth_date', 'first_name', 'last_name', 'username', 'photo_url', 'hash'].sort();
const hashedKeys = telegramKeys.filter(key => key !== 'hash');
