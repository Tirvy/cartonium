import { readFileSync, existsSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';
import type { Database } from '#shared/types/database';

// node-postgres returns bigint (int8) as a string by default. The app has always
// treated ids as numbers, and all ids stay below 2^53.
pg.types.setTypeParser(20, (value: string) => Number(value));

const DB_NAME = process.env.PG_DATABASE || 'cartonium';
const PG_HOST = process.env.PG_HOST || 'localhost';
const PG_PORT = Number(process.env.PG_PORT || 5433);
const PG_USER = process.env.PG_USER || 'postgres';
const PG_PASSWORD = process.env.PG_PASSWORD || 'postgres';

/**
 * In production the app runs from `.output/server`, while the schema file and
 * the embedded Postgres binaries live in the project root. Walk upwards until
 * we find `db/schema.sql`.
 */
function findProjectRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    if (existsSync(resolve(dir, 'db/schema.sql'))) {
      return dir;
    }
    const parent = resolve(dir, '..');
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
  return process.cwd();
}

const PROJECT_ROOT = findProjectRoot();
const PG_DATA_DIR = process.env.PG_DATA_DIR || resolve(PROJECT_ROOT, '.data/pg');
const AUTO_MIGRATE = process.env.DB_AUTO_MIGRATE !== 'false';

type AppGlobals = typeof globalThis & {
  __cartoniumDb?: Promise<Kysely<Database>>;
  __cartoniumEmbeddedPg?: any;
};

const globals = globalThis as AppGlobals;

async function canConnect(database: string): Promise<boolean> {
  const client = new pg.Client({
    host: PG_HOST,
    port: PG_PORT,
    user: PG_USER,
    password: PG_PASSWORD,
    database,
    connectionTimeoutMillis: 1500,
  });

  try {
    await client.connect();
    await client.end();
    return true;
  } catch {
    try {
      await client.end();
    } catch {
      // ignore
    }
    return false;
  }
}

function externalSsl() {
  return process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined;
}

async function canConnectUrl(connectionString: string): Promise<boolean> {
  const client = new pg.Client({
    connectionString,
    ssl: externalSsl(),
    connectionTimeoutMillis: 1500,
  });

  try {
    await client.connect();
    await client.end();
    return true;
  } catch {
    try {
      await client.end();
    } catch {
      // ignore
    }
    return false;
  }
}

/**
 * Load `embedded-postgres` from the project's own node_modules. Nitro trims
 * non-JS files out of the bundled copy, so resolving from the bundle breaks the
 * native binary package.
 */
async function loadEmbeddedPostgres(): Promise<any> {
  try {
    const { createRequire } = await import('node:module');
    const { pathToFileURL } = await import('node:url');
    const require = createRequire(resolve(PROJECT_ROOT, 'package.json'));
    const entry = require.resolve('embedded-postgres');
    const mod = await import(pathToFileURL(entry).href);
    return mod.default;
  } catch {
    const mod = await import('embedded-postgres');
    return mod.default;
  }
}

/**
 * Remove a `postmaster.pid` left behind by an unclean shutdown (e.g. the dev
 * process was force-killed). Without this, Postgres refuses to start with
 * "pre-existing shared memory block is still in use".
 */
async function cleanupStalePostmaster(): Promise<void> {
  const pidFile = resolve(PG_DATA_DIR, 'postmaster.pid');
  if (!existsSync(pidFile)) {
    return;
  }

  let pid: number | undefined;
  try {
    const [pidLine, dataDirLine] = readFileSync(pidFile, 'utf8').split('\n');
    pid = Number((pidLine || '').trim());
    const recordedDir = (dataDirLine || '').trim();
    if (recordedDir && resolve(recordedDir) !== resolve(PG_DATA_DIR)) {
      return;
    }
  } catch {
    return;
  }

  let alive = false;
  if (pid !== undefined && Number.isFinite(pid) && pid > 0) {
    try {
      process.kill(pid, 0);
      alive = true;
    } catch (error: any) {
      // EPERM means the process exists but we may not signal it.
      alive = error?.code === 'EPERM';
    }
  }

  if (alive) {
    console.warn(`[db] terminating stale postgres process ${pid}`);
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // ignore; forceKillStalePostgres() may handle it below
    }
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 750));
  }

  try {
    unlinkSync(pidFile);
  } catch {
    // ignore
  }
}

/**
 * Last-resort recovery for Windows: force-kill any postgres.exe belonging to
 * this project's embedded binaries. Only called after a failed start.
 */
function forceKillStalePostgres(): void {
  if (process.platform !== 'win32') {
    return;
  }
  try {
    const root = PROJECT_ROOT.replace(/'/g, "''");
    const script =
      `Get-CimInstance Win32_Process -Filter "Name='postgres.exe'" | ` +
      `Where-Object { $_.ExecutablePath -like '*${root}*' -or $_.CommandLine -like '*${root}*' } | ` +
      `ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
    execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
      stdio: 'ignore',
      timeout: 15000,
    });
  } catch {
    // ignore
  }
}

async function ensureEmbeddedPostgres(): Promise<void> {
  if (await canConnect('postgres')) {
    return;
  }

  const EmbeddedPostgres = await loadEmbeddedPostgres();
  const embedded = new EmbeddedPostgres({
    databaseDir: PG_DATA_DIR,
    port: PG_PORT,
    user: PG_USER,
    password: PG_PASSWORD,
    persistent: true,
    authMethod: 'password',
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: (message: string) => console.log('[embedded-postgres]', message),
    onError: (error: unknown) => console.error('[embedded-postgres]', error),
  });

  globals.__cartoniumEmbeddedPg = embedded;

  if (!existsSync(resolve(PG_DATA_DIR, 'PG_VERSION'))) {
    console.log(`[db] initialising embedded postgres in ${PG_DATA_DIR}`);
    await embedded.initialise();
  }

  console.log(`[db] starting embedded postgres on port ${PG_PORT}`);
  await cleanupStalePostmaster();
  try {
    await embedded.start();
  } catch (error) {
    console.warn('[db] embedded postgres failed to start, retrying after cleanup', error);
    await cleanupStalePostmaster();
    forceKillStalePostgres();
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 1000));
    await embedded.start();
  }

  if (!(await canConnect(DB_NAME))) {
    console.log(`[db] creating database "${DB_NAME}"`);
    await embedded.createDatabase(DB_NAME);
  }
}

async function applySchema(pool: pg.Pool): Promise<void> {
  const schemaPath = resolve(PROJECT_ROOT, 'db/schema.sql');
  if (!existsSync(schemaPath)) {
    throw new Error(`[db] schema file not found at ${schemaPath}`);
  }
  const schema = readFileSync(schemaPath, 'utf8');
  const client = await pool.connect();
  const lockKey = 727274; // arbitrary, stable advisory lock key

  try {
    await client.query('SELECT pg_advisory_lock($1)', [lockKey]);
    await client.query(schema);
  } finally {
    try {
      await client.query('SELECT pg_advisory_unlock($1)', [lockKey]);
    } catch {
      // ignore unlock errors; the connection is released below
    }
    client.release();
  }
}

async function bootstrap(): Promise<Kysely<Database>> {
  const connectionString = process.env.DATABASE_URL;
  const useExternal = !!connectionString && (await canConnectUrl(connectionString));

  if (connectionString && !useExternal) {
    console.warn('[db] DATABASE_URL is unreachable; falling back to embedded postgres');
  }

  if (!useExternal) {
    await ensureEmbeddedPostgres();
  }

  const pool = useExternal
    ? new pg.Pool({
        connectionString,
        ssl: externalSsl(),
      })
    : new pg.Pool({
        host: PG_HOST,
        port: PG_PORT,
        user: PG_USER,
        password: PG_PASSWORD,
        database: DB_NAME,
      });

  if (AUTO_MIGRATE) {
    await applySchema(pool);
  }

  return new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
  });
}

/**
 * Returns the shared Kysely instance, bootstrapping the database (and, when no
 * DATABASE_URL is set, an embedded PostgreSQL server) on first use.
 */
export function getDb(): Promise<Kysely<Database>> {
  if (!globals.__cartoniumDb) {
    globals.__cartoniumDb = bootstrap().catch((error) => {
      globals.__cartoniumDb = undefined;
      throw error;
    });
  }
  return globals.__cartoniumDb;
}

/**
 * Closes the pool and stops the embedded PostgreSQL instance (if this process
 * started it). Called from a Nitro shutdown hook so dev restarts do not leave a
 * stale postmaster behind.
 */
export async function closeDb(): Promise<void> {
  const dbPromise = globals.__cartoniumDb;
  globals.__cartoniumDb = undefined;

  if (dbPromise) {
    try {
      const db = await dbPromise;
      await db.destroy();
    } catch (error) {
      console.error('[db] failed to close pool', error);
    }
  }

  const embedded = globals.__cartoniumEmbeddedPg;
  globals.__cartoniumEmbeddedPg = undefined;

  if (embedded) {
    try {
      await embedded.stop();
    } catch (error) {
      console.error('[db] failed to stop embedded postgres', error);
    }
  }
}
