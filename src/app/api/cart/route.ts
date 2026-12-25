import { z } from "zod";
import { getUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { fromThisSite, privateJson } from "@/lib/server/request";
import { cartMap } from "@/lib/server/validate";

const body = z.object({ cart: cartMap, wishlist: z.array(z.uuid()).max(200) });

export async function PUT(request: Request) {
  if (!fromThisSite(request)) return privateJson({ error: "Not allowed" }, 403);
  const user = await getUser();
  if (!user) return privateJson({ error: "Not signed in" }, 401);
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success) return privateJson({ error: "Invalid cart" }, 400);
  const { error } = await db().from("saved_carts").upsert({ user_id: user.id, ...input.data, updated_at: new Date().toISOString() });
  return error ? privateJson({ error: "Not saved" }, 500) : privateJson({ ok: true });
}
