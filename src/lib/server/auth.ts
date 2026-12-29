import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type { Profile } from "../types";
import { db } from "./db";
import { env } from "./env";

/** Session cookies are never readable from browser scripts. */
export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" } as const;

export async function authClient() {
  await connection(); // the auth library reads the clock, which is only allowed for real requests
  const jar = await cookies();
  return createServerClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    cookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) jar.set(name, value, { ...options, ...cookieOptions });
        } catch {
          // Server Components cannot set cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/** The signed-in person with their current role, read fresh from the database once per request. */
export const getUser = cache(async (): Promise<Profile | null> => {
  const { data } = await (await authClient()).auth.getClaims();
  const id = data?.claims.sub;
  if (!id) return null;
  const { data: profile, error } = await db()
    .from("profiles")
    .select("id, email, name, phone, street, city, note, shop_name, shop_owner_name, clinic_name, doctor_name, licence_no_1, licence_no_2, gst_number, licence_photo, shop_photo, account_type, consumer_approved, role")
    .eq("id", id)
    .maybeSingle<Profile>();
  if (error) throw new Error("Could not read the account.");
  return profile;
});

export async function requireUser(next: string) {
  return (await getUser()) ?? redirect(`/login?next=${encodeURIComponent(next)}`);
}

/** Every admin page and every admin action calls this. */
export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "admin") notFound();
  return user;
}
