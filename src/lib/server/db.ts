import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

let client: SupabaseClient | undefined;

/** Full-access database client. Check who is asking before using it. */
export function db() {
  client ??= createClient(env.supabaseUrl(), env.supabaseSecretKey(), { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Unwrap a query result, or log the details and throw a safe error. */
export function must<T>({ data, error }: { data: T; error: { message: string; code?: string } | null }): NonNullable<T> {
  if (error || data === null) {
    console.error("Database error", error?.code, error?.message);
    throw new Error("The database request failed.");
  }
  return data as NonNullable<T>;
}

const BATCH = 1000;

/** Load every row. The database returns at most 1,000 per request, so sort by something unique and read in batches. */
export async function all<T>(batch: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string; code?: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const next = must(await batch(rows.length, rows.length + BATCH - 1));
    rows.push(...next);
    if (next.length < BATCH) return rows;
  }
}
