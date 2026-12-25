import { getUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { privateJson } from "@/lib/server/request";

/** Who is signed in, plus their saved cart. Pages stay cached; only this is per person. */
export async function GET() {
  const user = await getUser();
  if (!user) return privateJson({ user: null });
  const { data } = await db().from("saved_carts").select("cart, wishlist").eq("user_id", user.id).maybeSingle();
  const { role, ...profile } = user;
  return privateJson({ user: { ...profile, admin: role === "admin" }, saved: data });
}
