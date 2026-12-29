"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { digits } from "../format";
import { getUser } from "../server/auth";
import { db } from "../server/db";
import { allow } from "../server/limit";
import { CATALOG, getSettings } from "../server/queries";
import * as v from "../server/validate";
import type { MyWorkStatus, Result } from "../types";

const tooMany = { error: "Too many attempts. Please wait a few minutes and try again." };
const placed = z.object({ number: z.string(), token: z.string() });

export async function placeOrder(form: FormData, order: { key: string; items: { id: string; quantity: number }[]; promo: string; expected: number }): Promise<Result> {
  const { data, error } = v.readForm(form, v.customer.shape);
  if (error !== undefined) return { error };
  const basket = z.object({ key: z.uuid(), items: v.items.min(1), promo: v.promo, expected: z.number().int().min(0) }).safeParse(order);
  if (!basket.success) return { error: "Your cart could not be read. Please refresh the page." };
  if (!(await getSettings()).cities.includes(data.city)) return { error: "We do not deliver to that city yet." };
  if (!(await allow("order", 15, 3600))) return tooMany;

  const user = await getUser();
  if (user?.account_type === "consumer") {
    if (!user.consumer_approved) {
      return { error: "Your consumer registration is pending admin approval. You can place orders once approved." };
    }
    if (data.payment_method !== "prepaid") {
      return { error: "Cash on delivery is not available for Consumer Portal orders. Please pay prepaid." };
    }
    if (data.payment_ref.trim().length < 4) {
      return { error: "Enter your prepaid payment / UTR reference number." };
    }
  }
  const { key, items, promo, expected } = basket.data;
  const result = await db().rpc("place_order", { p_key: key, p_items: items, p_promo: promo, p_user: user?.id ?? null, p_customer: data, p_expected: expected });
  if (result.error) {
    console.error("Order failed", result.error.code, result.error.message);
    return { error: "The order could not be placed. You have not been charged. Please try again." };
  }
  const done = placed.safeParse(result.data);
  if (!done.success) return { error: (result.data as { error?: string })?.error ?? "The order could not be placed." };
  if (user) await db().from("profiles").update({ name: user.name || data.name, phone: data.phone, street: data.street, city: data.city, note: data.note }).eq("id", user.id);
  updateTag(CATALOG); // stock has changed
  return { url: `/order/${done.data.number}?key=${done.data.token}&new=1` };
}

export async function trackOrder(form: FormData): Promise<Result> {
  const { data, error } = v.readForm(form, { number: z.string().trim().min(1, "Enter your order number.").max(30), phone: v.phone });
  if (error !== undefined) return { error };
  if (!(await allow("track", 20, 900))) return tooMany;
  const { data: order } = await db().from("orders").select("number, token, phone_digits").eq("number", data.number.toUpperCase()).maybeSingle<{ number: string; token: string; phone_digits: string }>();
  // Compare the last ten digits, so +880 17… and 017… both work.
  if (!order || order.phone_digits.slice(-10) !== digits(data.phone).slice(-10)) return { error: "We could not find that order. Check the order number and phone, or call us for help." };
  return { url: `/order/${order.number}?key=${order.token}` };
}

export async function cancelOrder(number: string, token: string | null): Promise<Result> {
  const input = z.object({ number: z.string().max(30), token: z.uuid().nullable() }).safeParse({ number, token });
  if (!input.success) return { error: "Order not found." };
  const user = await getUser();
  const { data: order } = await db().from("orders").select("id, token, user_id").eq("number", input.data.number).maybeSingle<{ id: string; token: string; user_id: string | null }>();
  const allowed = order && ((user && order.user_id === user.id) || order.token === input.data.token);
  if (!allowed) return { error: "Order not found." };
  const { data: problem, error } = await db().rpc("set_order_status", { p_order: order.id, p_status: "cancelled", p_only_from: "received" });
  if (error || problem) return { error: problem ?? "The order could not be cancelled. Please call us." };
  updateTag(CATALOG);
  refresh();
  return { message: "Order cancelled" };
}

export async function sendMessage(form: FormData): Promise<Result> {
  // Hidden field that only bots fill in.
  if (form.get("website")) return { message: "Thank you. We will get back to you soon." };
  const { data, error } = v.readForm(form, { name: v.name, contact: v.longText(200, "Enter a phone number or email so we can reply."), order_number: z.string().trim().max(30), body: v.longText(3000, "Write your message.") });
  if (error !== undefined) return { error };
  if (!(await allow("message", 5, 3600))) return tooMany;
  const { error: failed } = await db().from("messages").insert(data);
  return failed ? { error: "Your message could not be sent. Please try again or call us." } : { message: "Thank you. We will get back to you soon." };
}

/** Reviews are open to people who bought the product, and appear once an admin approves them. */
export async function submitReview(form: FormData): Promise<Result> {
  const user = await getUser();
  if (!user) return { error: "Please sign in to write a review." };
  const { data, error } = v.readForm(form, { product_id: z.uuid(), rating: z.coerce.number("Choose a star rating.").int().min(1, "Choose a star rating.").max(5), body: v.longText(1500, "Write a few words about the product.") });
  if (error !== undefined) return { error };
  const { data: bought } = await db().from("order_items").select("id, orders!inner(user_id, status)").eq("product_id", data.product_id).eq("orders.user_id", user.id).neq("orders.status", "cancelled").limit(1);
  if (!bought?.length) return { error: "Only customers who bought this product can review it." };
  const { error: failed } = await db().from("product_reviews").insert({ ...data, user_id: user.id, name: user.name.split(" ")[0] || "Customer" });
  if (failed?.code === "23505") return { error: "You have already reviewed this product." };
  return failed ? { error: "Your review could not be saved. Please try again." } : { message: "Thank you. Your review will appear once we have checked it." };
}

export async function submitMyWork(form: FormData): Promise<Result> {
  if (form.get("website")) return { message: "Request submitted. We will review and approve it shortly." };
  const { data, error } = v.readForm(form, {
    name: v.name,
    phone: v.phone,
    address: z.string().trim().max(300),
    medicine_note: z.string().trim().max(500),
  });
  if (error !== undefined) return { error };
  if (!(await allow("my_work", 10, 3600))) return tooMany;

  const { error: failed } = await db().from("my_work_requests").insert({
    name: data.name,
    phone: data.phone,
    phone_digits: digits(data.phone),
    address: data.address,
    medicine_note: data.medicine_note,
  });
  if (failed) {
    console.error("My Work submit failed", failed.code);
    return { error: "Could not submit your request. Please try again." };
  }
  return { message: "Submitted! Once approved, your courier partner details will appear under Check Status." };
}

export type MyWorkStatusView = {
  id: string;
  name: string;
  status: MyWorkStatus;
  courier_name: string;
  courier_phone: string;
  courier_tracking_url: string;
  tracking_no: string;
  admin_note: string;
  approved_at: string | null;
  created_at: string;
};

export async function lookupMyWorkStatus(form: FormData): Promise<{ error?: string; rows?: MyWorkStatusView[] }> {
  const { data, error } = v.readForm(form, { phone: v.phone });
  if (error !== undefined) return { error };
  if (!(await allow("my_work_check", 30, 900))) return tooMany;

  const tail = digits(data.phone).slice(-10);
  const { data: rows, error: dbErr } = await db()
    .from("my_work_requests")
    .select("id, name, status, courier_name, tracking_no, admin_note, approved_at, created_at, courier_partners(name, phone, tracking_url)")
    .like("phone_digits", `%${tail}`)
    .order("created_at", { ascending: false })
    .limit(5)
    .overrideTypes<
      {
        id: string;
        name: string;
        status: MyWorkStatus;
        courier_name: string;
        tracking_no: string;
        admin_note: string;
        approved_at: string | null;
        created_at: string;
        courier_partners: { name: string; phone: string; tracking_url: string } | null;
      }[],
      { merge: false }
    >();

  if (dbErr) {
    console.error("My Work lookup failed", dbErr.code);
    return { error: "Could not check status right now. Please try again." };
  }

  return {
    rows: (rows ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      courier_name: r.courier_partners?.name || r.courier_name,
      courier_phone: r.courier_partners?.phone ?? "",
      courier_tracking_url: r.courier_partners?.tracking_url ?? "",
      tracking_no: r.tracking_no,
      admin_note: r.admin_note,
      approved_at: r.approved_at,
      created_at: r.created_at,
    })),
  };
}
