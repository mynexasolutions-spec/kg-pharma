import { z } from "zod";
import { getUser } from "@/lib/server/auth";
import { quoteOrder } from "@/lib/server/orders";
import { fromThisSite, privateJson } from "@/lib/server/request";
import { items, promo } from "@/lib/server/validate";

const body = z.object({ items, promo });

/** Live prices, stock and totals for a cart. The browser never works these out itself. */
export async function POST(request: Request) {
  if (!fromThisSite(request)) return privateJson({ error: "Not allowed" }, 403);
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success) return privateJson({ error: "Invalid cart" }, 400);
  const user = await getUser();
  return privateJson(await quoteOrder(input.data.items, input.data.promo, user?.id ?? null));
}
