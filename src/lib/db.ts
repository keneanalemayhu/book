import "server-only";
import pg from "pg";

// Return DATE columns as "yyyy-mm-dd" strings, not local-time Date objects.
pg.types.setTypeParser(1082, (v) => v);
// SUM()/COUNT() come back as bigint; our totals fit comfortably in a JS number.
pg.types.setTypeParser(20, (v) => Number(v));

const globalForPg = globalThis as unknown as { pool?: pg.Pool };

export const pool = globalForPg.pool ?? new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
if (process.env.NODE_ENV !== "production") globalForPg.pool = pool;

export async function query<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await pool.query<T>(sql, params)).rows;
}

export async function one<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  return (await pool.query<T>(sql, params)).rows[0];
}

export function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "23505";
}
