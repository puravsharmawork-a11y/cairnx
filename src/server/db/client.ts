/* One SQL layer, two engines: Postgres (DATABASE_URL, e.g. Neon/Supabase) or an embedded Postgres (PGlite)
   for zero-setup local use. The same SQL runs on both. */
import { MIGRATIONS } from "./migrations";

type Row = Record<string, any>;
type Db = { query: (sql: string, params?: any[]) => Promise<Row[]>; exec: (sql: string) => Promise<void> };

const g = globalThis as unknown as { __crainxDb?: Promise<Db> };

async function migrate(db: Db) {
  await db.exec(`create table if not exists schema_migrations (id int primary key, name text not null, applied_at timestamptz not null default now())`);
  const done = new Set((await db.query(`select id from schema_migrations`)).map((r) => Number(r.id)));
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    await db.exec(m.sql);
    await db.query(`insert into schema_migrations (id, name) values ($1,$2) on conflict do nothing`, [m.id, m.name]);
  }
}

async function init(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  let db: Db;
  if (url) {
    const { Pool } = await import("pg");
    const local = /localhost|127\.0\.0\.1|sslmode=disable/.test(url);
    const pool = new Pool({
      connectionString: url, max: Number(process.env.DB_POOL_MAX ?? 5), idleTimeoutMillis: 20_000, connectionTimeoutMillis: 8_000,
      ssl: local ? undefined : { rejectUnauthorized: process.env.DB_SSL_STRICT === "1" },
    });
    pool.on("error", (e) => console.error("[db] idle client error", e.message));
    db = { query: async (s, p = []) => (await pool.query(s, p)).rows, exec: async (s) => { await pool.query(s); } };
  } else {
    if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_DB)
      throw new Error("DATABASE_URL is required in production. Set it to a Postgres connection string.");
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("node:fs");
    const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
    if (dir !== "memory://") mkdirSync("./.data", { recursive: true });
    const lite = new PGlite(dir);
    await lite.waitReady;
    db = { query: async (s, p = []) => (await lite.query(s, p)).rows as Row[], exec: async (s) => { await lite.exec(s); } };
  }
  await migrate(db);
  return db;
}

export const getDb = () => {
  // If initialisation fails (e.g. database briefly unreachable) forget the rejected promise so the next request retries.
  g.__crainxDb ??= init().catch((e) => { g.__crainxDb = undefined; throw e; });
  return g.__crainxDb;
};
export async function query<T = Row>(sql: string, params: any[] = []): Promise<T[]> {
  return (await (await getDb()).query(sql, params)) as T[];
}
