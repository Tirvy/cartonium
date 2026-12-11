import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { H3Event, EventHandlerRequest } from 'h3';
import type { Selectable } from 'kysely';
import type { UsersTable } from '#shared/types/database';
import type { AuthUser, AuthUserMetadata } from '#shared/types/auth';
import type { TelegramUserData } from './telegram-login';
import { getDb } from './db';
import { env } from './env';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

export async function hashPasswordScrypt(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const hash = (await scryptAsync(password, salt, 64)).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export async function verifyPasswordScrypt(
  password: string,
  stored: string | null,
): Promise<boolean> {
  if (!stored) {
    return false;
  }
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) {
    return false;
  }
  const expected = Buffer.from(hash, 'hex');
  if (!expected.length) {
    return false;
  }
  const actual = await scryptAsync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function toAuthUser(row: Selectable<UsersTable>): AuthUser {
  return {
    id: row.id,
    email: row.email || '',
    user_metadata: (row.raw_user_meta_data || {}) as AuthUserMetadata,
  };
}

export function saveSession(event: H3Event<EventHandlerRequest>, user: AuthUser) {
  return setUserSession(event, { user });
}

export async function getSessionUser(event: H3Event<EventHandlerRequest>): Promise<AuthUser | null> {
  const session = await getUserSession(event);
  return (session.user as AuthUser | undefined) || null;
}

export async function requireSessionUser(event: H3Event<EventHandlerRequest>): Promise<AuthUser> {
  const user = await getSessionUser(event);
  if (!user?.id) {
    throw createError({ statusCode: 401, statusMessage: 'User not found' });
  }
  return user;
}

export function telegramMetadata(tgData: TelegramUserData): AuthUserMetadata {
  return {
    telegram_id: tgData.id,
    full_name: telegramFullName(tgData),
    first_name: tgData.first_name,
    avatar_url: tgData.photo_url,
    picture: tgData.photo_url,
    telegram_username: tgData.username,
    is_imaginery: true,
  };
}

export function telegramFullName(tgData: TelegramUserData): string {
  return [tgData.first_name, tgData.last_name].filter(Boolean).join(' ') || tgData.name || '';
}

export function telegramEmail(tgData: TelegramUserData): string {
  return `${tgData.id}@tgauth-happens.com`;
}

/**
 * Creates the auth user if needed, refreshes its Telegram metadata and mirrors
 * the display data into the app `profiles` table.
 */
export async function upsertTelegramUser(tgData: TelegramUserData): Promise<AuthUser> {
  const db = await getDb();
  const email = telegramEmail(tgData);
  const metadata = telegramMetadata(tgData);
  const fullName = telegramFullName(tgData);

  let row = await db
    .selectFrom('users')
    .selectAll()
    .where('email', '=', email)
    .executeTakeFirst();

  if (row) {
    row = await db
      .updateTable('users')
      .set({ raw_user_meta_data: metadata, updated_at: new Date() })
      .where('id', '=', row.id)
      .returningAll()
      .executeTakeFirstOrThrow();
  } else {
    row = await db
      .insertInto('users')
      .values({ email, raw_user_meta_data: metadata })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  await db
    .insertInto('profiles')
    .values({
      id: row.id,
      full_name: fullName || null,
      avatar_url: tgData.photo_url || null,
      telegram_username: tgData.username || null,
      bot_name: env.NUXT_PUBLIC_BOT_LOGIN,
      chat_id: tgData.id,
    })
    .onConflict((oc) =>
      oc.column('id').doUpdateSet({
        updated_at: new Date(),
        full_name: fullName || null,
        avatar_url: tgData.photo_url || null,
        telegram_username: tgData.username || null,
        bot_name: env.NUXT_PUBLIC_BOT_LOGIN,
        chat_id: tgData.id,
      }),
    )
    .execute();

  return toAuthUser(row);
}
