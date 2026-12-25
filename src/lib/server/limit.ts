import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

/** True while the caller is under the limit. Addresses are stored only as hashes. */
export async function allow(action: string, max: number, seconds: number, extra = "") {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const key = `${action}:${createHash("sha256").update(`${ip}|${extra}`).digest("hex").slice(0, 32)}`;
  const { data, error } = await db().rpc("allow_request", { p_key: key, p_max: max, p_seconds: seconds });
  if (error) console.error("Rate limit check failed", error.code);
  return error ? true : data === true;
}
