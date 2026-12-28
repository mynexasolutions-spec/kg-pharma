import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Category, Product, ProductDetails, Settings, StoredImage } from "../types";
import { all, db, must } from "./db";

/**
 * Public store content, cached until an admin changes it (the actions expire
 * these tags) and refreshed every minute in case the database is edited directly.
 */
export const CATALOG = "catalog";
export const CONTENT = "content";

type CategoryRow = Omit<Category, "image"> & { image: StoredImage | null };

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOG);
  cacheLife("minutes");
  const rows = must(await db().from("categories").select("id, slug, name, tagline, image").eq("active", true).order("position").order("name").overrideTypes<CategoryRow[], { merge: false }>());
  return rows.map((c) => ({ ...c, image: c.image?.url ?? null }));
}

const card = "id, slug, name, price, was, stock, flash, tabs, images, rating_avg, rating_count, categories!inner(slug, name)";
type ProductRow = Pick<Product, "id" | "slug" | "name" | "price" | "was" | "stock" | "flash" | "tabs"> & {
  images: StoredImage[]; rating_avg: number | null; rating_count: number; categories: { slug: string; name: string };
};

const toProduct = (r: ProductRow): Product => ({
  id: r.id, slug: r.slug, name: r.name, price: r.price, was: r.was, stock: r.stock, flash: r.flash, tabs: r.tabs,
  category: r.categories, image: r.images[0]?.url ?? null, rating: r.rating_avg === null ? null : Number(r.rating_avg), ratingCount: r.rating_count,
});

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG);
  cacheLife("minutes");
  const rows = await all((from, to) => db().from("products").select(card).eq("active", true).eq("categories.active", true).order("position").order("created_at", { ascending: false }).order("id").range(from, to).overrideTypes<ProductRow[], { merge: false }>());
  return rows.map(toProduct);
}

export async function getProduct(slug: string): Promise<ProductDetails | null> {
  "use cache";
  cacheTag(CATALOG);
  cacheLife("minutes");
  const { data, error } = await db().from("products").select(`${card}, about, size, directions, points`).eq("slug", slug).eq("active", true).eq("categories.active", true)
    .maybeSingle<ProductRow & Pick<ProductDetails, "about" | "size" | "directions" | "points">>();
  if (error) throw new Error("Could not load the product.");
  if (!data) return null;
  const { about, size, directions, points, images } = data;
  return { ...toProduct(data), about, size, directions, points, images: images.map((i) => i.url) };
}

export type Review = { id: string; name: string; rating: number; body: string; created_at: string };

export async function getProductReviews(productId: string): Promise<Review[]> {
  "use cache";
  cacheTag(CATALOG);
  cacheLife("minutes");
  return must(await db().from("product_reviews").select("id, name, rating, body, created_at").eq("product_id", productId).eq("approved", true).order("created_at", { ascending: false }).limit(20).overrideTypes<Review[], { merge: false }>());
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(CONTENT);
  cacheLife("minutes");
  return must(await db().from("settings").select("data").eq("id", 1).single<{ data: Settings }>()).data;
}

export async function getBrands() {
  "use cache";
  cacheTag(CONTENT);
  cacheLife("minutes");
  const rows = must(await db().from("brands").select("id, name, image").eq("active", true).order("position").overrideTypes<{ id: string; name: string; image: StoredImage | null }[], { merge: false }>());
  return rows.map((b) => ({ ...b, image: b.image?.url ?? null }));
}

export async function getTestimonials() {
  "use cache";
  cacheTag(CONTENT);
  cacheLife("minutes");
  return must(await db().from("testimonials").select("id, quote, name, detail").eq("active", true).order("position").overrideTypes<{ id: string; quote: string; name: string; detail: string }[], { merge: false }>());
}

export async function getFaqs() {
  "use cache";
  cacheTag(CONTENT);
  cacheLife("minutes");
  return must(await db().from("faqs").select("id, topic, question, answer").eq("active", true).order("position").overrideTypes<{ id: string; topic: string; question: string; answer: string }[], { merge: false }>());
}

export async function getPage(slug: string) {
  "use cache";
  cacheTag(CONTENT);
  cacheLife("minutes");
  const { data, error } = await db().from("pages").select("title, intro, body, image").eq("slug", slug).maybeSingle<{ title: string; intro: string; body: string; image: StoredImage | null }>();
  if (error) throw new Error("Could not load the page.");
  return data;
}
