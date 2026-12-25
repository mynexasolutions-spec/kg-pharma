import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import type { Field, Resource, Values } from "../admin-resources";
import { slugify } from "../format";
import type { Order, StoredImage } from "../types";
import { requireAdmin } from "./auth";
import { db, must } from "./db";
import { isOurImage } from "./imagekit";
import { orderFields } from "./orders";

export const PAGE_SIZE = 25;
const range = (page: number) => [(page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1] as const;

/** Read ?q= and ?page= safely. Symbols with meaning in database filters are dropped. */
export async function listParams(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const query = await searchParams;
  const one = (k: string) => (typeof query[k] === "string" ? query[k] : "");
  return { q: one("q").slice(0, 80).replace(/[^\p{L}\p{N} @+\-.]/gu, " ").trim(), status: one("status"), page: Math.min(10_000, Math.max(1, Math.trunc(Number(one("page"))) || 1)) };
}

type Row = Values & { id: string };

export async function listRecords(resource: Resource, q: string, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  const sorted = db().from(resource.table).select(["id", ...resource.columns.map((c) => c.name)].join(), { count: "exact" });
  const found = q ? sorted.ilike(resource.search, `%${q}%`) : sorted;
  const { data, count, error } = await (resource.table === "promo_codes" ? found.order("created_at", { ascending: false }) : found.order("position").order(resource.search)).range(from, to).overrideTypes<Row[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load the list.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function getRecord(resource: Resource, id: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await db().from(resource.table).select(["id", ...resource.fields.map((f) => f.name)].join()).eq("id", id).maybeSingle<Row>();
  if (error) throw new Error("Could not load the record.");
  return data;
}

export async function categoryOptions() {
  await requireAdmin();
  return must(await db().from("categories").select("id, name").order("position").overrideTypes<{ id: string; name: string }[], { merge: false }>());
}

export type Stats = {
  revenue30: number; revenuePrevious30: number; orders30: number; ordersToday: number; toPrepare: number; customers: number; pendingReviews: number; newMessages: number;
  days: { day: string; total: number; orders: number }[]; lowStock: { id: string; name: string; stock: number }[]; topProducts: { name: string; sold: number; total: number }[];
};

export async function getStats(timeZone: string): Promise<Stats> {
  await requireAdmin();
  return must(await db().rpc("admin_stats", { p_timezone: timeZone })) as Stats;
}

export type OrderRow = Pick<Order, "id" | "number" | "status" | "paid" | "total" | "name" | "phone" | "city" | "created_at">;

export async function listOrders(q: string, status: string, page: number, size = PAGE_SIZE) {
  await requireAdmin();
  let query = db().from("orders").select("id, number, status, paid, total, name, phone, city, created_at", { count: "exact" });
  if (status) query = query.eq("status", status);
  if (q) {
    const phone = q.replace(/\D/g, "");
    query = query.or([`number.ilike."%${q}%"`, `name.ilike."%${q}%"`, `email.ilike."%${q}%"`, ...(phone.length >= 4 ? [`phone_digits.like."%${phone}%"`] : [])].join());
  }
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1).overrideTypes<OrderRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load orders.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function getOrder(number: string) {
  await requireAdmin();
  const { data, error } = await db().from("orders").select(orderFields).eq("number", number).order("id", { referencedTable: "order_events" }).maybeSingle<Order>();
  if (error) throw new Error("Could not load the order.");
  return data;
}

export type CustomerRow = { id: string; name: string; email: string; phone: string; city: string; role: "customer" | "admin"; created_at: string; orders: number; spent: number };

export async function listCustomers(q: string, page: number) {
  await requireAdmin();
  return must(await db().rpc("admin_customers", { p_search: q, p_limit: PAGE_SIZE, p_offset: range(page)[0] })) as { total: number; rows: CustomerRow[] };
}

export type ReviewRow = { id: string; name: string; rating: number; body: string; approved: boolean; created_at: string; products: { name: string; slug: string } };

export async function listReviews(page: number) {
  await requireAdmin();
  const { data, count, error } = await db().from("product_reviews").select("id, name, rating, body, approved, created_at, products(name, slug)", { count: "exact" })
    .order("approved").order("created_at", { ascending: false }).range(...range(page)).overrideTypes<ReviewRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load reviews.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function countSampleRatings() {
  await requireAdmin();
  const { count } = await db().from("products").select("id", { count: "exact", head: true }).eq("rating_count", 0).not("rating_avg", "is", null);
  return count ?? 0;
}

export type MessageRow = { id: string; name: string; contact: string; order_number: string; body: string; handled: boolean; created_at: string };

export async function listMessages(page: number) {
  await requireAdmin();
  const { data, count, error } = await db().from("messages").select("*", { count: "exact" }).order("handled").order("created_at", { ascending: false }).range(...range(page)).overrideTypes<MessageRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load messages.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function getAllSettings() {
  await connection();
  await requireAdmin();
  return must(await db().from("settings").select("data").eq("id", 1).single<{ data: Values }>()).data;
}

const image = z.object({ url: z.string().refine(isOurImage, "Upload the picture again."), fileId: z.string().max(100) });

function schemaFor(field: Field): z.ZodType {
  const missing = `${field.label} is needed.`;
  switch (field.type) {
    case "text":
    case "textarea":
      return z.string().trim().min(field.required ? 1 : 0, missing).max(field.max, `${field.label} can be up to ${field.max} characters.`);
    case "slug":
      return z.string().max(300).transform((s) => slugify(s).slice(0, field.max));
    case "code":
      return z.string().trim().toUpperCase().refine((s) => (!s && !field.required) || /^[A-Z0-9_-]{3,30}$/.test(s), `${field.label} needs 3 to 30 letters, numbers, - or _.`);
    case "number": {
      const message = `${field.label} must be a whole number from ${field.min} to ${field.max}.`;
      return z.string().trim().transform((s) => (s === "" ? null : Number(s))).refine((n) => (n === null ? !field.required : Number.isInteger(n) && n >= field.min && n <= field.max), message);
    }
    case "money": {
      const min = field.min ?? 0;
      return z.string().trim().refine((s) => (s === "" ? !field.required : /^\d{1,7}(\.\d{1,2})?$/.test(s) && Math.round(Number(s) * 100) >= min), `${field.label} must be an amount such as 12.50.`).transform((s) => (s === "" ? null : Math.round(Number(s) * 100)));
    }
    case "date":
      // The code works until the end of that day in the store's time zone.
      return z.union([z.literal("").transform(() => null), z.iso.date(`${field.label} is not a valid date.`).transform((d) => `${d}T23:59:59+06:00`)]);
    case "boolean":
      return z.string().transform((s) => s === "on");
    case "category":
      return z.uuid("Choose a category.");
    case "lines":
      return z.string().max(20_000).transform((s) => [...new Set(s.split("\n").map((l) => l.trim()).filter(Boolean))]).refine((l) => l.length <= field.max && (!field.required || l.length > 0), `${field.label} needs ${field.required ? "1" : "0"} to ${field.max} lines.`);
    case "choices":
      return z.array(z.string().refine((s) => field.options.includes(s)));
    case "image":
      return z.string().transform(readJson).pipe(image.nullable());
    case "images":
      return z.string().transform(readJson).pipe(z.array(image).max(field.max, `Use up to ${field.max} pictures.`));
  }
}

function readJson(text: string, context: z.RefinementCtx) {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    context.addIssue({ code: "custom", message: "The pictures could not be read." });
    return z.NEVER;
  }
}

/** Only fields listed in the config are ever read from the form. */
export function parseFields(fields: Field[], form: FormData): { values: Values; error?: undefined } | { values?: undefined; error: string } {
  const values: Values = {};
  for (const field of fields) {
    const raw = field.type === "choices" ? form.getAll(field.name) : (form.get(field.name) ?? "");
    const result = schemaFor(field).safeParse(raw);
    if (!result.success) return { error: result.error.issues[0]?.message ?? `Please check ${field.label}.` };
    values[field.name] = result.data as Values[string];
  }
  return { values };
}

export function imagesIn(fields: Field[], values: Values | null): StoredImage[] {
  return fields.flatMap((f) => {
    const value = values?.[f.name];
    if (f.type === "image") return value ? [value as StoredImage] : [];
    return f.type === "images" ? ((value as StoredImage[] | null) ?? []) : [];
  });
}
