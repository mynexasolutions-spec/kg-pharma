import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import type { Field, Resource, Values } from "../admin-resources";
import { slugify } from "../format";
import { myWorkStatuses, orderStatuses, type CourierPartner, type MyWorkRequest, type MyWorkStatus, type Order, type OrderStatus, type StoredImage } from "../types";
import { requireAdmin } from "./auth";
import { all, db, must } from "./db";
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

export type AdminCategoryRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  image: StoredImage | null;
  position: number;
  active: boolean;
  products: number;
};

export type CategoryFilter = "" | "active" | "hidden" | "pictured";

export async function categoryCounts(): Promise<Record<"all" | Exclude<CategoryFilter, "">, number>> {
  await requireAdmin();
  const queries = [
    db().from("categories").select("id", { count: "exact", head: true }),
    db().from("categories").select("id", { count: "exact", head: true }).eq("active", true),
    db().from("categories").select("id", { count: "exact", head: true }).eq("active", false),
    db().from("categories").select("id", { count: "exact", head: true }).not("image", "is", null),
  ];
  const [all, active, hidden, pictured] = await Promise.all(
    queries.map(async (q) => {
      const { count, error } = await q;
      if (error) throw new Error("Could not load category counts.");
      return count ?? 0;
    }),
  );
  return { all, active, hidden, pictured };
}

export async function listAdminCategories(q: string, filter: CategoryFilter, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  let query = db()
    .from("categories")
    .select("id, slug, name, tagline, image, position, active", { count: "exact" });
  if (q) query = query.or(`name.ilike."%${q}%",tagline.ilike."%${q}%"`);
  if (filter === "active") query = query.eq("active", true);
  else if (filter === "hidden") query = query.eq("active", false);
  else if (filter === "pictured") query = query.not("image", "is", null);

  const [{ data, count, error }, productRefs] = await Promise.all([
    query
      .order("position")
      .order("name")
      .range(from, to)
      .overrideTypes<Omit<AdminCategoryRow, "products">[], { merge: false }>(),
    all((from, to) => db().from("products").select("category_id").order("id").range(from, to).overrideTypes<{ category_id: string }[], { merge: false }>()),
  ]);
  if (error && error.code !== "PGRST103") throw new Error("Could not load categories.");
  const counts = new Map<string, number>();
  for (const row of productRefs) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }
  const rows: AdminCategoryRow[] = (data ?? []).map((c) => ({ ...c, products: counts.get(c.id) ?? 0 }));
  return { rows, total: count ?? 0 };
}

export type AdminPromoRow = {
  id: string;
  code: string;
  percent: number;
  first_order_only: boolean;
  min_subtotal: number;
  max_uses: number | null;
  used: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
};

export type PromoFilter = "" | "active" | "inactive" | "first_order" | "expired";

export async function promoCounts(): Promise<Record<"all" | Exclude<PromoFilter, "">, number>> {
  await requireAdmin();
  const now = new Date().toISOString();
  const queries = [
    db().from("promo_codes").select("id", { count: "exact", head: true }),
    db().from("promo_codes").select("id", { count: "exact", head: true }).eq("active", true),
    db().from("promo_codes").select("id", { count: "exact", head: true }).eq("active", false),
    db().from("promo_codes").select("id", { count: "exact", head: true }).eq("first_order_only", true),
    db().from("promo_codes").select("id", { count: "exact", head: true }).lt("expires_at", now),
  ];
  const [all, active, inactive, first_order, expired] = await Promise.all(
    queries.map(async (q) => {
      const { count, error } = await q;
      if (error) throw new Error("Could not load promo counts.");
      return count ?? 0;
    }),
  );
  return { all, active, inactive, first_order, expired };
}

export async function listAdminPromos(q: string, filter: PromoFilter, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  const now = new Date().toISOString();
  let query = db()
    .from("promo_codes")
    .select("id, code, percent, first_order_only, min_subtotal, max_uses, used, expires_at, active, created_at", { count: "exact" });
  if (q) query = query.ilike("code", `%${q}%`);
  if (filter === "active") query = query.eq("active", true);
  else if (filter === "inactive") query = query.eq("active", false);
  else if (filter === "first_order") query = query.eq("first_order_only", true);
  else if (filter === "expired") query = query.lt("expires_at", now);

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to)
    .overrideTypes<AdminPromoRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load promo codes.");
  return { rows: data ?? [], total: count ?? 0 };
}

export type AdminBrandRow = {
  id: string;
  name: string;
  image: StoredImage | null;
  position: number;
  active: boolean;
};

export type BrandFilter = "" | "active" | "hidden" | "logo";

export async function brandCounts(): Promise<Record<"all" | Exclude<BrandFilter, "">, number>> {
  await requireAdmin();
  const queries = [
    db().from("brands").select("id", { count: "exact", head: true }),
    db().from("brands").select("id", { count: "exact", head: true }).eq("active", true),
    db().from("brands").select("id", { count: "exact", head: true }).eq("active", false),
    db().from("brands").select("id", { count: "exact", head: true }).not("image", "is", null),
  ];
  const [all, active, hidden, logo] = await Promise.all(
    queries.map(async (q) => {
      const { count, error } = await q;
      if (error) throw new Error("Could not load brand counts.");
      return count ?? 0;
    }),
  );
  return { all, active, hidden, logo };
}

export async function listAdminBrands(q: string, filter: BrandFilter, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  let query = db().from("brands").select("id, name, image, position, active", { count: "exact" });
  if (q) query = query.ilike("name", `%${q}%`);
  if (filter === "active") query = query.eq("active", true);
  else if (filter === "hidden") query = query.eq("active", false);
  else if (filter === "logo") query = query.not("image", "is", null);

  const { data, count, error } = await query
    .order("position")
    .order("name")
    .range(from, to)
    .overrideTypes<AdminBrandRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load brands.");
  return { rows: data ?? [], total: count ?? 0 };
}

export type AdminTestimonialRow = {
  id: string;
  name: string;
  detail: string;
  quote: string;
  position: number;
  active: boolean;
};

export type TestimonialFilter = "" | "active" | "hidden";

export async function testimonialCounts(): Promise<Record<"all" | Exclude<TestimonialFilter, "">, number>> {
  await requireAdmin();
  const queries = [
    db().from("testimonials").select("id", { count: "exact", head: true }),
    db().from("testimonials").select("id", { count: "exact", head: true }).eq("active", true),
    db().from("testimonials").select("id", { count: "exact", head: true }).eq("active", false),
  ];
  const [all, active, hidden] = await Promise.all(
    queries.map(async (q) => {
      const { count, error } = await q;
      if (error) throw new Error("Could not load review counts.");
      return count ?? 0;
    }),
  );
  return { all, active, hidden };
}

export async function listAdminTestimonials(q: string, filter: TestimonialFilter, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  let query = db().from("testimonials").select("id, name, detail, quote, position, active", { count: "exact" });
  if (q) query = query.or([`name.ilike."%${q}%"`, `detail.ilike."%${q}%"`, `quote.ilike."%${q}%"`].join());
  if (filter === "active") query = query.eq("active", true);
  else if (filter === "hidden") query = query.eq("active", false);

  const { data, count, error } = await query
    .order("position")
    .order("name")
    .range(from, to)
    .overrideTypes<AdminTestimonialRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load home page reviews.");
  return { rows: data ?? [], total: count ?? 0 };
}

export type AdminFaqRow = {
  id: string;
  topic: string;
  question: string;
  answer: string;
  position: number;
  active: boolean;
};

export type FaqFilter = "" | "active" | "hidden";

export async function faqCounts(): Promise<{ all: number; active: number; hidden: number; topics: number }> {
  await requireAdmin();
  const [allRes, activeRes, hiddenRes, topicsRes] = await Promise.all([
    db().from("faqs").select("id", { count: "exact", head: true }),
    db().from("faqs").select("id", { count: "exact", head: true }).eq("active", true),
    db().from("faqs").select("id", { count: "exact", head: true }).eq("active", false),
    db().from("faqs").select("topic").overrideTypes<{ topic: string }[], { merge: false }>(),
  ]);
  if (allRes.error || activeRes.error || hiddenRes.error || topicsRes.error) {
    throw new Error("Could not load FAQ counts.");
  }
  const topics = new Set((topicsRes.data ?? []).map((r) => r.topic).filter(Boolean)).size;
  return {
    all: allRes.count ?? 0,
    active: activeRes.count ?? 0,
    hidden: hiddenRes.count ?? 0,
    topics,
  };
}

export async function faqTopics(): Promise<string[]> {
  await requireAdmin();
  const data = must(await db().from("faqs").select("topic").order("topic").overrideTypes<{ topic: string }[], { merge: false }>());
  return [...new Set(data.map((r) => r.topic).filter(Boolean))];
}

export async function listAdminFaqs(q: string, filter: FaqFilter, topic: string, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  let query = db().from("faqs").select("id, topic, question, answer, position, active", { count: "exact" });
  if (q) query = query.or([`question.ilike."%${q}%"`, `answer.ilike."%${q}%"`, `topic.ilike."%${q}%"`].join());
  if (topic) query = query.eq("topic", topic);
  if (filter === "active") query = query.eq("active", true);
  else if (filter === "hidden") query = query.eq("active", false);

  const { data, count, error } = await query
    .order("position")
    .order("topic")
    .order("question")
    .range(from, to)
    .overrideTypes<AdminFaqRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load FAQs.");
  return { rows: data ?? [], total: count ?? 0 };
}

export type AdminPageRow = {
  id: string;
  slug: string;
  title: string;
  intro: string;
  body: string;
  image: StoredImage | null;
  position: number;
};

export async function listAdminPages(q: string) {
  await requireAdmin();
  let query = db().from("pages").select("id, slug, title, intro, body, image, position", { count: "exact" });
  if (q) query = query.or([`title.ilike."%${q}%"`, `intro.ilike."%${q}%"`, `slug.ilike."%${q}%"`].join());
  const { data, count, error } = await query.order("position").order("title").overrideTypes<AdminPageRow[], { merge: false }>();
  if (error) throw new Error("Could not load pages.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function getAdminPage(id: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await db().from("pages").select("id, slug, title, intro, body, image, position").eq("id", id).maybeSingle<AdminPageRow>();
  if (error) throw new Error("Could not load the page.");
  return data;
}

export type AdminProductRow = {
  id: string;
  slug: string;
  name: string;
  category_id: string;
  price: number;
  was: number | null;
  stock: number;
  active: boolean;
  flash: boolean;
  images: StoredImage[];
};

export type ProductFilter = "" | "active" | "low" | "out" | "hidden" | "flash";

export async function productCounts(): Promise<Record<"all" | Exclude<ProductFilter, "">, number>> {
  await requireAdmin();
  const queries = [
    db().from("products").select("id", { count: "exact", head: true }),
    db().from("products").select("id", { count: "exact", head: true }).eq("active", true),
    db().from("products").select("id", { count: "exact", head: true }).gt("stock", 0).lte("stock", 10),
    db().from("products").select("id", { count: "exact", head: true }).eq("stock", 0),
    db().from("products").select("id", { count: "exact", head: true }).eq("active", false),
    db().from("products").select("id", { count: "exact", head: true }).eq("flash", true),
  ];
  const [all, active, low, out, hidden, flash] = await Promise.all(
    queries.map(async (q) => {
      const { count, error } = await q;
      if (error) throw new Error("Could not load product counts.");
      return count ?? 0;
    }),
  );
  return { all, active, low, out, hidden, flash };
}

export async function listAdminProducts(q: string, filter: ProductFilter, categoryId: string, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  let query = db()
    .from("products")
    .select("id, slug, name, category_id, price, was, stock, active, flash, images", { count: "exact" });
  if (q) query = query.ilike("name", `%${q}%`);
  if (categoryId && z.uuid().safeParse(categoryId).success) query = query.eq("category_id", categoryId);
  if (filter === "active") query = query.eq("active", true);
  else if (filter === "low") query = query.gt("stock", 0).lte("stock", 10);
  else if (filter === "out") query = query.eq("stock", 0);
  else if (filter === "hidden") query = query.eq("active", false);
  else if (filter === "flash") query = query.eq("flash", true);

  const { data, count, error } = await query.order("position").order("name").range(from, to).overrideTypes<AdminProductRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load products.");
  return { rows: data ?? [], total: count ?? 0 };
}

export type Stats = {
  revenue30: number; revenuePrevious30: number; orders30: number; ordersToday: number; toPrepare: number; customers: number; pendingReviews: number; newMessages: number;
  days: { day: string; total: number; orders: number }[]; lowStock: { id: string; name: string; stock: number }[]; topProducts: { name: string; sold: number; total: number }[];
};

export async function getStats(timeZone: string): Promise<Stats> {
  await requireAdmin();
  return must(await db().rpc("admin_stats", { p_timezone: timeZone })) as Stats;
}

export type OrderRow = Pick<Order, "id" | "number" | "status" | "paid" | "payment_method" | "payment_ref" | "order_source" | "total" | "name" | "phone" | "city" | "created_at">;

export async function listOrders(q: string, status: string, page: number, size = PAGE_SIZE) {
  await requireAdmin();
  let query = db().from("orders").select("id, number, status, paid, payment_method, payment_ref, order_source, total, name, phone, city, created_at", { count: "exact" });
  if (status) query = query.eq("status", status);
  if (q) {
    const phone = q.replace(/\D/g, "");
    query = query.or([`number.ilike."%${q}%"`, `name.ilike."%${q}%"`, `email.ilike."%${q}%"`, ...(phone.length >= 4 ? [`phone_digits.like."%${phone}%"`] : [])].join());
  }
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1).overrideTypes<OrderRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load orders.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function orderCounts(): Promise<Record<"all" | OrderStatus, number>> {
  await requireAdmin();
  const counts = await Promise.all(
    orderStatuses.map(async (status) => {
      const { count, error } = await db().from("orders").select("id", { count: "exact", head: true }).eq("status", status);
      if (error) throw new Error("Could not load order counts.");
      return [status, count ?? 0] as const;
    }),
  );
  const byStatus = Object.fromEntries(counts) as Record<OrderStatus, number>;
  const all = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  return { all, ...byStatus };
}

export async function getOrder(number: string) {
  await requireAdmin();
  const { data, error } = await db().from("orders").select(orderFields).eq("number", number).order("id", { referencedTable: "order_events" }).maybeSingle<Order>();
  if (error) throw new Error("Could not load the order.");
  return data;
}

export type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  shop_name: string;
  shop_owner_name: string;
  clinic_name: string;
  doctor_name: string;
  licence_no_1: string;
  licence_no_2: string;
  gst_number: string;
  licence_photo: StoredImage | null;
  shop_photo: StoredImage | null;
  account_type: "shop" | "doctor" | "consumer";
  consumer_approved: boolean;
  role: "customer" | "admin";
  created_at: string;
  orders: number;
  spent: number;
};
export type CustomerFilter = "" | "customer" | "admin";

export async function customerCounts(): Promise<{ all: number; customer: number; admin: number; buyers: number }> {
  await requireAdmin();
  const [allRes, customerRes, adminRes, buyerRes] = await Promise.all([
    db().from("profiles").select("id", { count: "exact", head: true }),
    db().from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    db().from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin"),
    db().from("orders").select("user_id").not("user_id", "is", null).neq("status", "cancelled").overrideTypes<{ user_id: string }[], { merge: false }>(),
  ]);
  if (allRes.error || customerRes.error || adminRes.error || buyerRes.error) {
    throw new Error("Could not load customer counts.");
  }
  const buyers = new Set((buyerRes.data ?? []).map((o) => o.user_id)).size;
  return {
    all: allRes.count ?? 0,
    customer: customerRes.count ?? 0,
    admin: adminRes.count ?? 0,
    buyers,
  };
}

export async function listCustomers(q: string, page: number, filter: CustomerFilter = "") {
  await requireAdmin();
  if (!filter) {
    return must(await db().rpc("admin_customers", { p_search: q, p_limit: PAGE_SIZE, p_offset: range(page)[0] })) as { total: number; rows: CustomerRow[] };
  }
  const [from, to] = range(page);
  let query = db()
    .from("profiles")
    .select("id, name, email, phone, street, city, shop_name, shop_owner_name, clinic_name, doctor_name, licence_no_1, licence_no_2, gst_number, licence_photo, shop_photo, account_type, consumer_approved, role, created_at", { count: "exact" })
    .eq("role", filter);
  if (q) {
    query = query.or([
      `name.ilike."%${q}%"`,
      `email.ilike."%${q}%"`,
      `phone.ilike."%${q}%"`,
      `shop_name.ilike."%${q}%"`,
      `shop_owner_name.ilike."%${q}%"`,
      `clinic_name.ilike."%${q}%"`,
      `doctor_name.ilike."%${q}%"`,
      `licence_no_1.ilike."%${q}%"`,
      `licence_no_2.ilike."%${q}%"`,
      `gst_number.ilike."%${q}%"`,
    ].join());
  }
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to)
    .overrideTypes<Omit<CustomerRow, "orders" | "spent">[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load customers.");
  const profiles = data ?? [];
  const stats = new Map<string, { orders: number; spent: number }>();
  if (profiles.length) {
    const { data: orderRows, error: ordErr } = await db()
      .from("orders")
      .select("user_id, total")
      .in("user_id", profiles.map((p) => p.id))
      .neq("status", "cancelled")
      .overrideTypes<{ user_id: string; total: number }[], { merge: false }>();
    if (ordErr) throw new Error("Could not load customer orders.");
    for (const o of orderRows ?? []) {
      const prev = stats.get(o.user_id) ?? { orders: 0, spent: 0 };
      stats.set(o.user_id, { orders: prev.orders + 1, spent: prev.spent + o.total });
    }
  }
  const rows: CustomerRow[] = profiles.map((p) => {
    const s = stats.get(p.id) ?? { orders: 0, spent: 0 };
    return { ...p, orders: s.orders, spent: s.spent };
  });
  return { total: count ?? 0, rows };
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
export type MessageFilter = "" | "new" | "done" | "with_order";

export async function messageCounts(): Promise<{ all: number; new: number; done: number; with_order: number }> {
  await requireAdmin();
  const [allRes, newRes, doneRes, orderRes] = await Promise.all([
    db().from("messages").select("id", { count: "exact", head: true }),
    db().from("messages").select("id", { count: "exact", head: true }).eq("handled", false),
    db().from("messages").select("id", { count: "exact", head: true }).eq("handled", true),
    db().from("messages").select("id", { count: "exact", head: true }).neq("order_number", ""),
  ]);
  if (allRes.error || newRes.error || doneRes.error || orderRes.error) {
    throw new Error("Could not load message counts.");
  }
  return {
    all: allRes.count ?? 0,
    new: newRes.count ?? 0,
    done: doneRes.count ?? 0,
    with_order: orderRes.count ?? 0,
  };
}

export async function listMessages(page: number, q = "", filter: MessageFilter = "") {
  await requireAdmin();
  let query = db().from("messages").select("*", { count: "exact" });
  if (filter === "new") query = query.eq("handled", false);
  else if (filter === "done") query = query.eq("handled", true);
  else if (filter === "with_order") query = query.neq("order_number", "");
  if (q) {
    query = query.or([`name.ilike."%${q}%"`, `contact.ilike."%${q}%"`, `order_number.ilike."%${q}%"`, `body.ilike."%${q}%"`].join());
  }
  const { data, count, error } = await query
    .order("handled")
    .order("created_at", { ascending: false })
    .range(...range(page))
    .overrideTypes<MessageRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load messages.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function getAllSettings() {
  await connection();
  await requireAdmin();
  return must(await db().from("settings").select("data").eq("id", 1).single<{ data: Values }>()).data;
}

export type ConsumerApprovalFilter = "" | "pending" | "approved";

export type ConsumerAccountRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  consumer_approved: boolean;
  created_at: string;
};

export async function consumerApprovalCounts(): Promise<{ all: number; pending: number; approved: number }> {
  await requireAdmin();
  const [allRes, pendingRes, approvedRes] = await Promise.all([
    db().from("profiles").select("id", { count: "exact", head: true }).eq("account_type", "consumer"),
    db().from("profiles").select("id", { count: "exact", head: true }).eq("account_type", "consumer").eq("consumer_approved", false),
    db().from("profiles").select("id", { count: "exact", head: true }).eq("account_type", "consumer").eq("consumer_approved", true),
  ]);
  if (allRes.error || pendingRes.error || approvedRes.error) {
    throw new Error("Could not load consumer registration counts.");
  }
  return {
    all: allRes.count ?? 0,
    pending: pendingRes.count ?? 0,
    approved: approvedRes.count ?? 0,
  };
}

export async function listConsumerAccounts(q: string, filter: ConsumerApprovalFilter, page: number) {
  await requireAdmin();
  const [from, to] = range(page);
  let query = db()
    .from("profiles")
    .select("id, name, email, phone, street, city, consumer_approved, created_at", { count: "exact" })
    .eq("account_type", "consumer");
  if (filter === "pending") query = query.eq("consumer_approved", false);
  else if (filter === "approved") query = query.eq("consumer_approved", true);
  if (q) {
    query = query.or([`name.ilike."%${q}%"`, `phone.ilike."%${q}%"`, `street.ilike."%${q}%"`, `email.ilike."%${q}%"`].join());
  }
  const { data, count, error } = await query
    .order("consumer_approved")
    .order("created_at", { ascending: false })
    .range(from, to)
    .overrideTypes<ConsumerAccountRow[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load consumer registrations.");
  return { rows: data ?? [], total: count ?? 0 };
}

export type MyWorkFilter = "" | MyWorkStatus;

export async function listCourierPartners(): Promise<CourierPartner[]> {
  await requireAdmin();
  const { data, error } = await db()
    .from("courier_partners")
    .select("id, name, phone, tracking_url, active, created_at")
    .order("name")
    .overrideTypes<CourierPartner[], { merge: false }>();
  if (error) throw new Error("Could not load courier partners.");
  return data ?? [];
}

export async function myWorkCounts(): Promise<Record<"all" | MyWorkStatus, number>> {
  await requireAdmin();
  const counts = await Promise.all(
    myWorkStatuses.map(async (status) => {
      const { count, error } = await db().from("my_work_requests").select("id", { count: "exact", head: true }).eq("status", status);
      if (error) throw new Error("Could not load My Work counts.");
      return [status, count ?? 0] as const;
    }),
  );
  const byStatus = Object.fromEntries(counts) as Record<MyWorkStatus, number>;
  const all = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  return { all, ...byStatus };
}

export async function listMyWorkRequests(page: number, q = "", filter: MyWorkFilter = "") {
  await requireAdmin();
  let query = db()
    .from("my_work_requests")
    .select("id, name, phone, address, medicine_note, status, courier_partner_id, courier_name, tracking_no, admin_note, approved_at, created_at", { count: "exact" });
  if (filter) query = query.eq("status", filter);
  if (q) {
    const phoneDigits = q.replace(/\D/g, "");
    query = query.or([
      `name.ilike."%${q}%"`,
      `phone.ilike."%${q}%"`,
      `courier_name.ilike."%${q}%"`,
      `address.ilike."%${q}%"`,
      `medicine_note.ilike."%${q}%"`,
      `tracking_no.ilike."%${q}%"`,
      ...(phoneDigits.length >= 4 ? [`phone_digits.like."%${phoneDigits}%"`] : []),
    ].join());
  }
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(...range(page))
    .overrideTypes<MyWorkRequest[], { merge: false }>();
  if (error && error.code !== "PGRST103") throw new Error("Could not load My Work requests.");
  return { rows: data ?? [], total: count ?? 0 };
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
