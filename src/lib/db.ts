import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

export type Sql = <T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
) => Promise<T[]>;

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const memory = process.env.CATCHUP_DB === "memory";

const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
};

function postgresEnabled(): boolean {
  return databaseUrl !== "" && !memory;
}

function migrationsDir(): string {
  return path.join(process.cwd(), "migrations");
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (postgresEnabled()) {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  const db = await local();
  return (await db.query<T>(text, params)).rows;
}

// Do not call sql() from inside withTransaction. On PGlite that waits on the
// same connection the transaction already holds.
export async function withTransaction<T>(fn: (query: Sql) => Promise<T>): Promise<T> {
  if (postgresEnabled()) {
    const pool = (cache.dbPool ??= new pg.Pool({
      connectionString: databaseUrl,
      max: 5,
    }));
    const client = await pool.connect();
    try {
      await client.query("begin");
      const query: Sql = async (text, params = []) =>
        (await client.query(text, params)).rows as never;
      const result = await fn(query);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }

  const db = await local();
  return db.transaction(async (tx) => {
    const query: Sql = async (text, params = []) =>
      (await tx.query(text, params)).rows as never;
    return fn(query);
  });
}

async function local(): Promise<PGlite> {
  if (!cache.dbLocal) {
    cache.dbLocal = startLocal().catch((error: unknown) => {
      cache.dbLocal = undefined;
      throw error;
    });
  }
  return cache.dbLocal;
}

async function startLocal(): Promise<PGlite> {
  if (process.env.CATCHUP_REQUIRE_PG === "1") {
    throw new Error(
      "Auf Cloudflare Workers braucht CatchUp PostgreSQL. DATABASE_URL setzen (z. B. Neon) und als Wrangler-Secret hinterlegen.",
    );
  }
  const inMemory = memory || process.env.NODE_ENV === "production";
  const db = new PGlite(inMemory ? undefined : ".pglite");
  try {
    await migratePglite(db);
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

async function migratePglite(db: PGlite): Promise<void> {
  await db.exec(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set(
    (
      await db.query<{ name: string }>("select name from schema_migrations")
    ).rows.map((row) => row.name),
  );
  const files = (await readdir(migrationsDir()).catch(() => []))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  for (const file of files.filter((name) => !done.has(name))) {
    const migration = await readFile(path.join(migrationsDir(), file), "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(migration);
      await tx.query("insert into schema_migrations (name) values ($1)", [file]);
    });
  }
}
