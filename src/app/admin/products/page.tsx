import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminFade, AdminInteractiveCard, AdminProgressBar, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { ProductsToolbar, type ProductTab } from "@/components/admin/products-toolbar";
import { AdminHeader, Nothing, Pager, Table } from "@/components/admin/ui";
import { discountOf, money } from "@/lib/format";
import { categoryOptions, listAdminProducts, listParams, PAGE_SIZE, productCounts, type ProductFilter } from "@/lib/server/admin";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "Products" };

const allowedFilters: readonly ProductFilter[] = ["", "active", "low", "out", "hidden", "flash"];

function productsHref(filter: ProductFilter, q: string, category: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (category) sp.set("category", category);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/products?${qs}` : "/admin/products";
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#fdecea] px-2.5 py-0.5 text-xs font-semibold text-[#8c1d13]">
        <span className="size-1.5 rounded-full bg-[#dc2626]" aria-hidden="true" />
        Sold out
      </span>
    );
  }
  if (stock <= 10) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#fff4de] px-2.5 py-0.5 text-xs font-semibold text-[#854d0e]">
        <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
        {stock} left
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-pine">
      <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
      {stock} in stock
    </span>
  );
}

function VisibilityBadge({ active }: { active: boolean }) {
  return active ? (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">
      <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
      Visible
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#64748b]">
      <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden="true" />
      Hidden
    </span>
  );
}

const summaryCards: { key: "all" | "active" | "low" | "out"; filter: ProductFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Products", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "active", filter: "active", label: "Visible in Store", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "low", filter: "low", label: "Low Stock (≤10)", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
  { key: "out", filter: "out", label: "Sold Out", dot: "bg-[#dc2626]", tone: "bg-[#fdecea] text-[#8c1d13]" },
];

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const raw = await searchParams;
  const { q, page } = await listParams(searchParams);
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: ProductFilter = allowedFilters.includes(rawFilter as ProductFilter) ? (rawFilter as ProductFilter) : "";
  const category = typeof raw.category === "string" ? raw.category : "";

  const [{ rows, total }, counts, categories] = await Promise.all([
    listAdminProducts(q, filter, category, page),
    productCounts(),
    categoryOptions(),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const validCategory = categoryMap.has(category) ? category : "";

  const tabs: ProductTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "active", label: "Visible", count: counts.active },
    { value: "low", label: "Low stock", count: counts.low },
    { value: "out", label: "Sold out", count: counts.out },
    { value: "hidden", label: "Hidden", count: counts.hidden },
    { value: "flash", label: "Flash sale", count: counts.flash },
  ];

  return (
    <>
      <AdminHeader
        title="Products"
        intro={`${total} ${total === 1 ? "product" : "products"} matching · Prices, stock, pictures and catalog visibility.`}
      >
        {(q || filter || validCategory) && (
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
        <Link href="/admin/products/new" className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add product
        </Link>
      </AdminHeader>

      {/* Compact Inventory Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const active = filter === card.filter && !validCategory && !q;
          return (
            <AdminStaggerItem key={card.key}>
              <AdminInteractiveCard>
                <Link
                  href={productsHref(card.filter, q, validCategory)}
                  aria-current={active ? "true" : undefined}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                    active
                      ? "border-pine bg-pine text-white shadow-xs"
                      : "border-pine/10 bg-white text-pine-deep shadow-2xs hover:border-leaf/40 hover:bg-mint/40"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={`grid size-4 shrink-0 place-items-center rounded-full ${active ? "bg-white/15" : card.tone}`} aria-hidden="true">
                      <span className={`size-1.5 rounded-full ${active ? "bg-[#2fd191]" : card.dot}`} />
                    </span>
                    <span className={`truncate font-semibold ${active ? "text-white" : "text-pine/80"}`}>{card.label}</span>
                  </span>
                  <b className="shrink-0 text-sm font-bold tabular-nums sm:text-base">{counts[card.key]}</b>
                </Link>
              </AdminInteractiveCard>
            </AdminStaggerItem>
          );
        })}
      </AdminStagger>

      {/* Modern Search + Category + Segmented Tabs Toolbar */}
      <ProductsToolbar q={q} filter={filter} category={validCategory} categories={categories} tabs={tabs} />

      {rows.length ? (
        <>
          {/* Desktop Product Table */}
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="Products" head={["Product", "Category", "Price", "Stock", "Visibility", ""]}>
              {rows.map((p) => {
                const thumb = p.images?.[0];
                const sale = discountOf(p);
                const catName = categoryMap.get(p.category_id) ?? "Uncategorized";
                return (
                  <tr key={p.id} className="group relative transition-colors hover:bg-mint/55">
                    <td className="min-w-60">
                      <div className="flex items-center gap-3">
                        {thumb ? (
                          <Image
                            src={thumb.url}
                            alt=""
                            width={96}
                            height={96}
                            sizes="48px"
                            className="size-12 shrink-0 rounded-xl border border-pine/10 bg-mist object-contain p-0.5"
                          />
                        ) : (
                          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-dashed border-pine/20 bg-mist text-[10px] font-medium text-pine/55">
                            None
                          </span>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="line-clamp-1 font-semibold text-pine-deep underline-offset-4 after:absolute after:inset-0 hover:underline"
                          >
                            {p.name}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-pine/55">
                            <span className="truncate">{p.slug}</span>
                            {p.flash && (
                              <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e]">
                                Flash sale
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-flex rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-pine">{catName}</span>
                    </td>
                    <td className="whitespace-nowrap">
                      <div className="flex items-baseline gap-1.5">
                        <b className="font-bold tabular-nums text-pine-deep">{money(p.price)}</b>
                        {p.was && p.was > p.price && (
                          <span className="text-xs tabular-nums text-pine/45 line-through">{money(p.was)}</span>
                        )}
                      </div>
                      {sale > 0 && <span className="text-[11px] font-semibold text-leaf">−{sale}% off</span>}
                    </td>
                    <td className="min-w-32">
                      <StockBadge stock={p.stock} />
                      {p.stock > 0 && p.stock <= 10 && (
                        <div className="mt-1.5 max-w-24">
                          <AdminProgressBar percent={(p.stock / 10) * 100} className="bg-amber" />
                        </div>
                      )}
                    </td>
                    <td>
                      <VisibilityBadge active={p.active} />
                    </td>
                    <td className="text-right">
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-1 rounded-full border border-pine/15 bg-white px-3 py-1 text-xs font-semibold text-pine shadow-2xs transition group-hover:border-pine group-hover:bg-pine group-hover:text-white"
                      >
                        Edit →
                      </span>
                    </td>
                  </tr>
                );
              })}
            </Table>
          </AdminFade>

          {/* Mobile Product Cards */}
          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((p) => {
              const thumb = p.images?.[0];
              const sale = discountOf(p);
              const catName = categoryMap.get(p.category_id) ?? "Uncategorized";
              return (
                <AdminStaggerItem key={p.id}>
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="block rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)] transition active:scale-[0.99]"
                  >
                    <div className="flex items-start gap-3">
                      {thumb ? (
                        <Image
                          src={thumb.url}
                          alt=""
                          width={112}
                          height={112}
                          sizes="64px"
                          className="size-16 shrink-0 rounded-xl border border-pine/10 bg-mist object-contain p-1"
                        />
                      ) : (
                        <span className="grid size-16 shrink-0 place-items-center rounded-xl border border-dashed border-pine/20 bg-mist text-xs font-medium text-pine/55">
                          None
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <b className="line-clamp-2 text-sm font-bold leading-snug text-pine-deep">{p.name}</b>
                          <VisibilityBadge active={p.active} />
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-medium text-pine">{catName}</span>
                          {p.flash && (
                            <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] font-semibold text-[#854d0e]">Flash sale</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-mist/70 px-3 py-2">
                      <div className="flex items-baseline gap-1.5">
                        <b className="text-base tabular-nums text-pine-deep">{money(p.price)}</b>
                        {p.was && p.was > p.price && (
                          <span className="text-xs tabular-nums text-pine/45 line-through">{money(p.was)}</span>
                        )}
                        {sale > 0 && <span className="text-[11px] font-semibold text-leaf">−{sale}%</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <StockBadge stock={p.stock} />
                        <span aria-hidden="true" className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-pine ring-1 ring-pine/15">
                          Edit →
                        </span>
                      </div>
                    </div>
                  </Link>
                </AdminStaggerItem>
              );
            })}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q || filter || validCategory ? "No products match your current filter." : "Nothing here yet. Add your first product."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter, category: validCategory }} />
    </>
  );
}
