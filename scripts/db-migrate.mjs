// Applies each file in supabase/migrations once, in order.
import { readdir, readFile } from "node:fs/promises";
import { connect, fail } from "./lib.mjs";

const folder = new URL("../supabase/migrations/", import.meta.url);
const sql = connect();
try {
  await sql`create schema if not exists app_private`;
  await sql`create table if not exists app_private.migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set((await sql`select name from app_private.migrations`).map((r) => r.name));
  for (const name of (await readdir(folder)).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(name)) continue;
    const text = await readFile(new URL(name, folder), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(text);
      await tx`insert into app_private.migrations (name) values (${name})`;
    });
    console.log(`Applied ${name}`);
  }
  await sql`notify pgrst, 'reload schema'`;
  console.log("Database is up to date.");
} catch (error) {
  fail(error);
} finally {
  await sql.end();
}
