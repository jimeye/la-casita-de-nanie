import "server-only";
import { Pool, type PoolClient } from "pg";

const url = process.env.DATABASE_URL;
let pool: Pool | null = null;
let ready: Promise<unknown> | null = null;

export class DatabaseMissingError extends Error {
  constructor() {
    super("DATABASE_URL n'est pas configurée");
  }
}

export function hasDatabase() {
  return Boolean(url);
}

const SCHEMA = `
  create table if not exists content (
    key text primary key,
    value jsonb not null,
    updated_at timestamptz not null default now()
  );
  create table if not exists bookings (
    id text primary key,
    data jsonb not null,
    created_at timestamptz not null default now()
  );
  create table if not exists photos (
    id text primary key,
    data bytea not null,
    created_at timestamptz not null default now()
  );
`;

export async function db(): Promise<Pool> {
  if (!url) throw new DatabaseMissingError();
  pool ??= new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10_000 });
  ready ??= withLock(pool, (c) => c.query(SCHEMA)).catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
  return pool;
}

/** Transaction sous verrou unique : deux clients ne peuvent pas prendre les mêmes dates. */
async function withLock<T>(p: Pool, run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await p.connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(7242026)");
    const result = await run(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function locked<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  return withLock(await db(), run);
}
