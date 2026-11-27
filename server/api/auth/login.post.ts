import { getDb } from '~~/server/utils/db';
import { saveSession, toAuthUser, verifyPasswordScrypt } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' });
  }

  const db = await getDb();
  const row = await db
    .selectFrom('users')
    .selectAll()
    .where('email', '=', email)
    .executeTakeFirst();

  if (!row || !verifyPasswordScrypt(password, row.password_hash)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid email or password' });
  }

  const user = toAuthUser(row);
  await saveSession(event, user);

  return { ok: true, user };
});
