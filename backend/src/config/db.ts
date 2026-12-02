import { Pool, QueryResultRow } from "pg";
import { env } from "./env";

// Database is optional during scaffold development. The API can start without it.
export const pool = env.DATABASE_URL
  ? new Pool({ connectionString: env.DATABASE_URL, ssl: env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined })
  : null;

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []) {
  if (!pool) throw new Error("Database is not configured. Set DATABASE_URL in backend/.env.");
  return pool.query<T>(text, values);
}
