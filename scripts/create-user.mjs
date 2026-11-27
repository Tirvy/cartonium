#!/usr/bin/env node
/**
 * Creates or updates an email/password user in the local database.
 *
 *   node scripts/create-user.mjs --email admin@example.com --password secret --name "Admin"
 *
 * Uses the same defaults as the app (embedded Postgres on port 5433). If the
 * embedded server is not running, it is started for the duration of the script.
 */
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import pg from 'pg';

const DB_NAME = process.env.PG_DATABASE || 'cartonium';
const PG_HOST = process.env.PG_HOST || 'localhost';
const PG_PORT = Number(process.env.PG_PORT || 5433);
const PG_USER = process.env.PG_USER || 'postgres';
const PG_PASSWORD = process.env.PG_PASSWORD || 'postgres';
const PG_DATA_DIR = process.env.PG_DATA_DIR || resolve(process.cwd(), '.data/pg');

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index !== -1 ? process.argv[index + 1] : fallback;
}

const email = String(arg('email', '')).trim().toLowerCase();
const password = String(arg('password', ''));
const name = arg('name', '');

if (!email || !password) {
  console.error('Usage: node scripts/create-user.mjs --email <email> --password <password> [--name <name>]');
  process.exit(1);
}

function hashPassword(value) {
  const salt = randomBytes(16).toString('hex');
  return `scrypt$${salt}$${scryptSync(value, salt, 64).toString('hex')}`;
}

function clientConfig(database) {
  return {
    host: PG_HOST,
    port: PG_PORT,
    user: PG_USER,
    password: PG_PASSWORD,
    database,
    connectionTimeoutMillis: 1500,
  };
}

async function canConnect(database) {
  const client = new pg.Client(clientConfig(database));
  try {
    await client.connect();
    await client.end();
    return true;
  } catch {
    return false;
  }
}

let embedded;
let started = false;

const externalReachable = process.env.DATABASE_URL
  ? await (async () => {
      const client = new pg.Client({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
        connectionTimeoutMillis: 1500,
      });
      try {
        await client.connect();
        await client.end();
        return true;
      } catch {
        return false;
      }
    })()
  : false;

if (!externalReachable && !(await canConnect('postgres'))) {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  embedded = new EmbeddedPostgres({
    databaseDir: PG_DATA_DIR,
    port: PG_PORT,
    user: PG_USER,
    password: PG_PASSWORD,
    persistent: true,
    authMethod: 'password',
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {},
  });
  if (!existsSync(resolve(PG_DATA_DIR, 'PG_VERSION'))) {
    await embedded.initialise();
  }
  await embedded.start();
  started = true;
}

const pool = externalReachable
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    })
  : new pg.Pool(clientConfig(DB_NAME));

try {
  const existingDb = externalReachable || (await canConnect(DB_NAME));
  if (!existingDb && embedded) {
    await embedded.createDatabase(DB_NAME);
  }

  const schemaPath = resolve(process.cwd(), 'db/schema.sql');
  await pool.query(readFileSync(schemaPath, 'utf8'));

  const metadata = name ? { full_name: name } : {};
  const result = await pool.query(
    `INSERT INTO public.users (email, password_hash, raw_user_meta_data)
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           raw_user_meta_data = EXCLUDED.raw_user_meta_data,
           updated_at = now()
     RETURNING id`,
    [email, hashPassword(password), JSON.stringify(metadata)],
  );

  console.log(`User ready: ${email} (${result.rows[0].id})`);
} finally {
  await pool.end();
  if (started && embedded) {
    await embedded.stop();
  }
}
