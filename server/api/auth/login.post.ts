import { getDb } from '~~/server/utils/db';
import { saveSession, toAuthUser, verifyPasswordScrypt } from '~~/server/utils/auth';
import { checkRateLimit, clientKey } from '~~/server/utils/rate-limit';
import { readBodyAs } from '~~/server/utils/validation';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(1).max(1024),
});

export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, loginSchema);
  const ip = clientKey(event);

  const perIp = checkRateLimit(`login:ip:${ip}`, 20, 60_000);
  if (!perIp.ok) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many login attempts. Try again later.',
      data: { retryAfter: perIp.retryAfterSeconds },
    });
  }

  const perAccount = checkRateLimit(`login:account:${body.email}`, 10, 60_000);
  if (!perAccount.ok) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many login attempts. Try again later.',
      data: { retryAfter: perAccount.retryAfterSeconds },
    });
  }

  const db = await getDb();
  const row = await db
    .selectFrom('users')
    .selectAll()
    .where('email', '=', body.email)
    .executeTakeFirst();

  if (!row || !(await verifyPasswordScrypt(body.password, row.password_hash))) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid email or password' });
  }

  const user = toAuthUser(row);
  await saveSession(event, user);

  return { ok: true, user };
});
