"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { discountOf } from "@/lib/format";
import { matches, productTabs } from "@/lib/links";
import type { Product } from "@/lib/types";
import { button } from "@/lib/ui";
import { Drawer } from "./drawer";
import { Icon, Stars } from "./icons";
import { ProductGrid } from "./product-card";
import { triggerStoreLoader } from "./store-loader";

const sorts: Record<string, { label: string; compare?: (a: Product, b: Product) => number }> = {
  featured: { label: "Featured" },
  "price-low": { label: "Price: low to high", compare: (a, b) => a.price - b.price },
  "price-high": { label: "Price: high to low", compare: (a, b) => b.price - a.price },
  rating: { label: "Top rated", compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
};

const prices: Record<string, { label: string; test: (paise: number) => boolean }> = {
  any: { label: "Any price", test: () => true },
  "under-100": { label: "Under ₹100", test: (p) => p < 10000 },
  "100-300": { label: "₹100 to ₹300", test: (p) => p >= 10000 && p <= 30000 },
  "over-300": { label: "Over ₹300", test: (p) => p > 30000 },
};

const ratings = [
  { value: "0", label: "All ratings", stars: 0 },
  { value: "4", label: "4 & up", stars: 4 },
  { value: "3", label: "3 & up", stars: 3 },
] as const;

const PAGE_SIZE = 12;

function pageList(current: number, total: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-pine/10 py-4 first:border-t-0 first:pt-0">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-pine/70">{title}</h3>
      {children}
    </div>
  );
}

/** Search, filters, and sort live in the URL, so results can be shared and Back works. */
export function ShopView({ products, hideCategories = false }: { products: Product[]; hideCategories?: boolean }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openedWith, setOpenedWith] = useState("");
  const filterKey = params.toString();

  const scrollToResults = () => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById("shop-results");
      if (!el) return;
      window.dispatchEvent(new CustomEvent("smooth-scroll-to", { detail: { element: el, offset: -92 } }));
    });
  };

  const openDrawer = () => {
    setOpenedWith(filterKey);
    setFiltersOpen(true);
  };

  const closeDrawer = () => {
    setFiltersOpen(false);
    if (filterKey !== openedWith) scrollToResults();
  };

  const query = params.get("q")?.trim() ?? "";
  const sort = sorts[params.get("sort") ?? ""] ? params.get("sort")! : "featured";
  const price = prices[params.get("price") ?? ""] ? params.get("price")! : "any";
  const minRating = ratings.some((r) => r.value === params.get("rating")) ? params.get("rating")! : "0";
  const onSale = params.get("sale") === "1";
  const flashOnly = params.get("flash") === "1";
  const inStockOnly = params.get("stock") === "1";
  const selectedTags = (params.get("tag") ?? "").split(",").filter(Boolean);
  const selectedCats = (params.get("cat") ?? "").split(",").filter(Boolean);

  // Derive real categories & collections present in the current dataset.
  const categoryList = Array.from(
    products.reduce((map, p) => {
      const prev = map.get(p.category.slug);
      map.set(p.category.slug, { slug: p.category.slug, name: p.category.name, count: (prev?.count ?? 0) + 1 });
      return map;
    }, new Map<string, { slug: string; name: string; count: number }>()).values()
  );
  const showCategories = !hideCategories && categoryList.length > 1;
  const availableTabs = productTabs.filter((t) => products.some((p) => p.tabs.includes(t)));

  // Next.js keeps useSearchParams in step with replaceState, with no server round trip.
  const patchParams = (updates: Record<string, string | null>) => {
    triggerStoreLoader(1200);
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(updates)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    if (!("page" in updates)) next.delete("page");
    window.history.replaceState(null, "", next.size ? `${pathname}?${next}` : pathname);
    if (!filtersOpen) scrollToResults();
  };

  const toggleMulti = (key: "cat" | "tag", current: string[], item: string) => {
    const next = current.includes(item) ? current.filter((x) => x !== item) : [...current, item];
    patchParams({ [key]: next.length ? next.join(",") : null });
  };

  const resetAll = () => {
    triggerStoreLoader(1200);
    window.history.replaceState(null, "", pathname);
    if (!filtersOpen) scrollToResults();
  };

  const { compare } = sorts[sort];
  const ratingFloor = Number(minRating);
  const items = products.filter((p) => {
    if (query && !matches(p, query)) return false;
    if (showCategories && selectedCats.length && !selectedCats.includes(p.category.slug)) return false;
    if (!prices[price].test(p.price)) return false;
    if (ratingFloor > 0 && (p.rating ?? 0) < ratingFloor) return false;
    if (onSale && discountOf(p) <= 0) return false;
    if (flashOnly && !p.flash) return false;
    if (inStockOnly && p.stock <= 0) return false;
    if (selectedTags.length && !selectedTags.some((t) => p.tabs.includes(t))) return false;
    return true;
  });
  if (compare) items.sort(compare);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const rawPage = Math.max(1, Math.trunc(Number(params.get("page")) || 1));
  const page = Math.min(rawPage, totalPages);
  const startIndex = (page - 1) * PAGE_SIZE;
  const visible = items.slice(startIndex, startIndex + PAGE_SIZE);

  const goToPage = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    patchParams({ page: clamped === 1 ? null : String(clamped) });
  };

  // Build removable active filter chips.
  const chips: { id: string; label: string; clear: () => void }[] = [];
  if (query) chips.push({ id: "q", label: `Search: “${query}”`, clear: () => patchParams({ q: null }) });
  for (const slug of selectedCats) {
    const cat = categoryList.find((c) => c.slug === slug);
    if (cat) chips.push({ id: `cat-${slug}`, label: cat.name, clear: () => toggleMulti("cat", selectedCats, slug) });
  }
  if (price !== "any") chips.push({ id: "price", label: prices[price].label, clear: () => patchParams({ price: null }) });
  if (ratingFloor > 0) chips.push({ id: "rating", label: `${ratingFloor}★ & up`, clear: () => patchParams({ rating: null }) });
  if (onSale) chips.push({ id: "sale", label: "On Sale", clear: () => patchParams({ sale: null }) });
  if (flashOnly) chips.push({ id: "flash", label: "Flash Deals", clear: () => patchParams({ flash: null }) });
  if (inStockOnly) chips.push({ id: "stock", label: "In Stock", clear: () => patchParams({ stock: null }) });
  for (const tag of selectedTags) {
    chips.push({ id: `tag-${tag}`, label: tag, clear: () => toggleMulti("tag", selectedTags, tag) });
  }

  const activeFilterCount = chips.filter((c) => c.id !== "q").length;

  const filterControls = (
    <div>
      {showCategories && (
        <FilterGroup title="Categories">
          <ul className="space-y-1">
            {categoryList.map((c) => {
              const checked = selectedCats.includes(c.slug);
              return (
                <li key={c.slug}>
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleMulti("cat", selectedCats, c.slug)}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${
                      checked ? "bg-pine font-semibold text-white" : "text-pine/85 hover:bg-mint hover:text-pine"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        aria-hidden="true"
                        className={`grid size-4 shrink-0 place-items-center rounded border transition-colors ${
                          checked ? "border-white bg-white text-pine" : "border-pine/30 bg-white"
                        }`}
                      >
                        {checked && <Icon name="check" className="size-3" strokeWidth={2.5} />}
                      </span>
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className={`ml-2 text-xs tabular-nums ${checked ? "text-white/80" : "text-pine/50"}`}>
                      {c.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterGroup>
      )}

      <FilterGroup title="Price">
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(prices).map(([key, entry]) => {
            const active = price === key;
            return (
              <motion.button
                key={key}
                type="button"
                whileTap={{ scale: 0.96 }}
                aria-pressed={active}
                onClick={() => patchParams({ price: key === "any" ? null : key })}
                className={`h-9 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-pine bg-pine text-white shadow-xs"
                    : "border-pine/15 bg-mist/60 text-pine/85 hover:border-pine/35 hover:bg-mint"
                }`}
              >
                {entry.label}
              </motion.button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Deals & Stock">
        <div className="space-y-1.5">
          {[
            { key: "sale" as const, label: "On Sale", active: onSale, count: products.filter((p) => discountOf(p) > 0).length },
            { key: "flash" as const, label: "Flash Deals", active: flashOnly, count: products.filter((p) => p.flash).length },
            { key: "stock" as const, label: "In Stock Only", active: inStockOnly, count: products.filter((p) => p.stock > 0).length },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={item.active}
              onClick={() => patchParams({ [item.key]: item.active ? null : "1" })}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-sm text-pine/90 transition-colors hover:bg-mint"
            >
              <span className="flex items-center gap-2">
                <span className="font-medium">{item.label}</span>
                <span className="text-xs tabular-nums text-pine/50">({item.count})</span>
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  item.active ? "bg-leaf" : "bg-pine/20"
                }`}
              >
                <span
                  className={`inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform ${
                    item.active ? "translate-x-[1.125rem]" : "translate-x-1"
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Customer Rating">
        <div className="space-y-1">
          {ratings.map((r) => {
            const active = minRating === r.value;
            return (
              <button
                key={r.value}
                type="button"
                aria-pressed={active}
                onClick={() => patchParams({ rating: r.value === "0" ? null : r.value })}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-sm transition-colors ${
                  active ? "bg-pine font-semibold text-white" : "text-pine/85 hover:bg-mint"
                }`}
              >
                <span className="flex items-center gap-2">
                  {r.stars > 0 && <Stars filled={r.stars} className="size-3.5" />}
                  <span>{r.label}</span>
                </span>
                {active && <Icon name="check" className="size-4" />}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {availableTabs.length > 0 && (
        <FilterGroup title="Collections">
          <div className="flex flex-wrap gap-1.5">
            {availableTabs.map((t) => {
              const active = selectedTags.includes(t);
              return (
                <motion.button
                  key={t}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  aria-pressed={active}
                  onClick={() => toggleMulti("tag", selectedTags, t)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-pine bg-pine text-white"
                      : "border-pine/20 bg-white text-pine/85 hover:border-pine/45 hover:bg-mint"
                  }`}
                >
                  {t}
                </motion.button>
              );
            })}
          </div>
        </FilterGroup>
      )}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[264px_1fr] lg:items-start lg:gap-7 xl:grid-cols-[280px_1fr]">
      {/* Desktop sticky left filter sidebar */}
      <aside
        aria-label="Product filters"
        data-lenis-prevent
        className="no-scrollbar hidden rounded-[10px] border border-pine/10 bg-white p-5 shadow-[0_12px_32px_-20px_rgba(2,79,58,0.18)] lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold tracking-tight text-pine">Filters</h2>
            {activeFilterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber px-1.5 text-[0.7rem] font-bold text-pine-deep">
                {activeFilterCount}
              </span>
            )}
          </div>
          {chips.length > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-leaf underline-offset-4 hover:text-pine hover:underline"
            >
              Reset all
            </button>
          )}
        </div>
        {filterControls}
      </aside>

      {/* Main toolbar, quick mobile chips, active filter chips, and product grid */}
      <div id="shop-results" className="min-w-0 scroll-mt-24">
        <div className="mb-3.5 flex items-center justify-between gap-2 rounded-[10px] border border-pine/10 bg-white px-3 py-2.5 shadow-[0_8px_24px_-18px_rgba(2,79,58,0.2)] sm:mb-5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={openDrawer}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-pine/25 bg-mist/70 px-3.5 text-xs font-semibold text-pine transition-colors hover:border-pine hover:bg-mint sm:h-10 sm:gap-2 sm:px-4 sm:text-sm lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 sm:size-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-[0.65rem] font-bold text-pine-deep sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[0.7rem]">
                  {activeFilterCount}
                </span>
              )}
            </motion.button>
            <p role="status" className="truncate text-xs font-medium text-pine/75 sm:text-sm">
              <span className="font-bold text-pine">{items.length}</span>{" "}
              <span className="max-[374px]:hidden">{items.length === 1 ? "product" : "products"}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label htmlFor="shop-sort" className="hidden text-xs font-semibold uppercase tracking-wider text-pine/60 sm:inline">
              Sort
            </label>
            <select
              id="shop-sort"
              aria-label="Sort by"
              value={sort}
              onChange={(e) => patchParams({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="h-9 max-w-[9.5rem] truncate rounded-full border border-pine/25 bg-mist/70 px-3 text-xs font-medium text-pine outline-none transition-colors hover:border-pine/50 focus:border-pine sm:h-10 sm:max-w-none sm:px-4 sm:text-sm"
            >
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>

        {/* One-tap quick filter strip for mobile & tablet */}
        <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 py-0.5 lg:hidden">
          {[
            { label: "All", active: activeFilterCount === 0, onClick: resetAll },
            { label: "On Sale", active: onSale, onClick: () => patchParams({ sale: onSale ? null : "1" }) },
            { label: "Flash Deals", active: flashOnly, onClick: () => patchParams({ flash: flashOnly ? null : "1" }) },
            { label: "Under ₹100", active: price === "under-100", onClick: () => patchParams({ price: price === "under-100" ? null : "under-100" }) },
            { label: "4★ & up", active: minRating === "4", onClick: () => patchParams({ rating: minRating === "4" ? null : "4" }) },
            { label: "In Stock", active: inStockOnly, onClick: () => patchParams({ stock: inStockOnly ? null : "1" }) },
          ].map((q) => (
            <motion.button
              key={q.label}
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-pressed={q.active}
              onClick={q.onClick}
              className={`h-8 shrink-0 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                q.active
                  ? "border-pine bg-pine text-white shadow-xs"
                  : "border-pine/15 bg-white text-pine/85 hover:border-pine/35 hover:bg-mint"
              }`}
            >
              {q.label}
            </motion.button>
          ))}
        </div>

        {/* Removable active filter chips */}
        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden sm:mb-5"
            >
              <div className="flex flex-wrap items-center gap-2 pb-1">
                {chips.map((chip) => (
                  <motion.button
                    key={chip.id}
                    type="button"
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={chip.clear}
                    className="inline-flex items-center gap-1.5 rounded-full border border-pine/15 bg-mint px-3 py-1.5 text-xs font-semibold text-pine transition-colors hover:border-pine/40 hover:bg-pine hover:text-white"
                  >
                    <span>{chip.label}</span>
                    <Icon name="close" className="size-3.5" />
                  </motion.button>
                ))}
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-2 py-1 text-xs font-semibold text-leaf underline-offset-4 hover:text-pine hover:underline"
                >
                  Clear all
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {items.length ? (
          <ProductGrid
            key={`${page}-${sort}-${chips.map((c) => c.id).join("|")}`}
            items={visible}
            className="grid grid-cols-1 gap-2.5 min-[340px]:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
          />
        ) : (
          <div className="my-8 flex flex-col items-center rounded-3xl border border-pine/10 bg-mist/60 px-6 py-16 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-pine">No matching products</h2>
            <p className="mt-2 max-w-[40ch] text-sm text-pine/75">
              Try clearing a filter or widening your price and rating selection.
            </p>
            <button type="button" onClick={resetAll} className={`${button.primary} mt-6`}>
              Reset All Filters
            </button>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-pine/10 pt-6 sm:flex-row">
            <p className="text-xs font-medium tabular-nums text-pine/70 sm:text-sm">
              Showing <span className="font-bold text-pine">{startIndex + 1}–{startIndex + visible.length}</span> of{" "}
              <span className="font-bold text-pine">{items.length}</span> products
            </p>
            <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                aria-label="Previous page"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-3 text-xs font-semibold text-pine transition-colors hover:border-pine hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-4 sm:text-sm"
              >
                <Icon name="arrow" className="size-4 rotate-180" />
                <span className="hidden sm:inline">Prev</span>
              </motion.button>

              {pageList(page, totalPages).map((entry, idx) =>
                entry === "..." ? (
                  <span key={`gap-${idx}`} aria-hidden="true" className="px-1 text-sm font-semibold text-pine/45 select-none">
                    &hellip;
                  </span>
                ) : (
                  <motion.button
                    key={entry}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    aria-current={entry === page ? "page" : undefined}
                    aria-label={`Page ${entry}`}
                    onClick={() => goToPage(entry)}
                    className={`relative grid size-9 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors sm:size-10 sm:text-sm ${
                      entry === page
                        ? "text-white"
                        : "border border-pine/15 bg-white text-pine hover:border-pine/45 hover:bg-mint"
                    }`}
                  >
                    {entry === page && (
                      <motion.span
                        layoutId="shop-pagination-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-pine shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{entry}</span>
                  </motion.button>
                )
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
                aria-label="Next page"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-3 text-xs font-semibold text-pine transition-colors hover:border-pine hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-4 sm:text-sm"
              >
                <span className="hidden sm:inline">Next</span>
                <Icon name="arrow" className="size-4" />
              </motion.button>
            </nav>
          </div>
        )}
      </div>

      {/* Mobile & tablet slide-in filter drawer */}
      <Drawer open={filtersOpen} onClose={closeDrawer} title="Filters" side="left">
        <div className="flex-1 overflow-y-auto px-6 pb-6">{filterControls}</div>
        <div className="flex items-center gap-3 border-t border-pine/10 bg-white px-6 py-4">
          {chips.length > 0 && (
            <button type="button" onClick={resetAll} className={`${button.outline} h-11 px-4 text-sm`}>
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={closeDrawer}
            className={`${button.primary} h-11 flex-1`}
          >
            Show {items.length} {items.length === 1 ? "Result" : "Results"}
          </button>
        </div>
      </Drawer>
    </div>
  );
}
