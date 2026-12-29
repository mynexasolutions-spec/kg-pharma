import "server-only";
import type { Order, Quote } from "../types";
import { db, must } from "./db";

export async function quoteOrder(items: { id: string; quantity: number }[], promo: string, userId: string | null, phone = ""): Promise<Quote> {
  return must(await db().rpc("price_order", { p_items: items, p_promo: promo, p_user: userId, p_phone: phone })) as Quote;
}

export const orderFields = "id, number, token, status, paid, payment_method, payment_ref, order_source, created_at, name, phone, email, street, city, note, subtotal, discount, shipping, total, promo_code, user_id, order_items(id, slug, name, image, price, quantity), order_events(status, created_at)";

/** An order, for its owner or for someone holding its private link. */
export async function findOrder(number: string, token: string | undefined, userId: string | null) {
  const { data, error } = await db().from("orders").select(orderFields).eq("number", number).order("id", { referencedTable: "order_events" }).maybeSingle<Order>();
  if (error) throw new Error("Could not load the order.");
  if (!data) return null;
  return (userId && data.user_id === userId) || (token && data.token === token) ? data : null;
}

export async function ordersOf(userId: string) {
  return must(
    await db()
      .from("orders")
      .select("number, status, paid, payment_method, payment_ref, order_source, total, created_at, city, street, order_items(product_id, slug, name, image, price, quantity)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100)
      .overrideTypes<
        (Pick<Order, "number" | "status" | "paid" | "payment_method" | "payment_ref" | "order_source" | "total" | "created_at" | "city" | "street"> & {
          order_items: {
            product_id: string | null;
            slug: string;
            name: string;
            image: string | null;
            price: number;
            quantity: number;
          }[];
        })[],
        { merge: false }
      >(),
  );
}
