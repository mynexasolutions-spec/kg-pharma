"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { matches } from "@/lib/links";
import type { Product } from "@/lib/types";
import { button } from "@/lib/ui";
import { EmptyState } from "./cart-parts";
import { ProductGrid } from "./product-card";

const sorts: Record<string, { label: string; compare?: (a: Product, b: Product) => number }> = {
  featured: { label: "Featured" },
  "price-low": { label: "Price: low to high", compare: (a, b) => a.price - b.price },
  "price-high": { label: "Price: high to low", compare: (a, b) => b.price - a.price },
  rating: { label: "Top rated", compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
};

const prices: Record<string, { label: string; test: (cents: number) => boolean }> = {
  any: { label: "Any price", test: () => true },
  "under-20": { label: "Under $20", test: (c) => c < 2000 },
  "20-25": { label: "$20 to $25", test: (c) => c >= 2000 && c <= 2500 },
  "over-25": { label: "Over $25", test: (c) => c > 2500 },
};

const PAGE_SIZE = 25;
const select = "h-11 rounded-full border border-pine/50 bg-white px-4 text-base sm:text-sm";

/** Search, price and sort live in the URL, so results can be shared and Back works. */
export function ShopView({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const query = params.get("q")?.trim() ?? "";
  const sort = sorts[params.get("sort") ?? ""] ? params.get("sort")! : "featured";
  const price = prices[params.get("price") ?? ""] ? params.get("price")! : "any";

  // Next.js keeps useSearchParams in step with replaceState, with no server round trip.
  const update = (key: string, value: string, fallback: string) => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    window.history.replaceState(null, "", next.size ? `${pathname}?${next}` : pathname);
  };

  const { compare } = sorts[sort];
  const items = products.filter((p) => matches(p, query) && prices[price].test(p.price));
  if (compare) items.sort(compare);

  const page = Math.max(1, Number(params.get("page")) || 1);
  const visible = items.slice(0, page * PAGE_SIZE);

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <p role="status">
          {items.length} {items.length === 1 ? "product" : "products"}
          {query && <> for <b>“{query}”</b> <Link href={pathname} className="ml-2 underline underline-offset-4">Clear search</Link></>}
        </p>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Price" value={price} onChange={(e) => update("price", e.target.value, "any")} className={select}>
            {Object.entries(prices).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select aria-label="Sort by" value={sort} onChange={(e) => update("sort", e.target.value, "featured")} className={select}>
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>
      {items.length ? <ProductGrid items={visible} /> : <EmptyState title="No products found" text="Try another word or a wider price range." action="See all products" />}
      {items.length > visible.length && <button type="button" onClick={() => update("page", String(page + 1), "1")} className={`${button.outline} mx-auto mt-12 flex h-12 px-7`}>Show More</button>}
    </>
  );
}
