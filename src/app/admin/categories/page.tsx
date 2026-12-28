import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CategoriesToolbar, type CategoryTab } from "@/components/admin/categories-toolbar";
import { AdminFade, AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { AdminHeader, Nothing, Pager, Table } from "@/components/admin/ui";
import { categoryCounts, listAdminCategories, listParams, PAGE_SIZE, type CategoryFilter } from "@/lib/server/admin";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "Categories" };

const allowedFilters: readonly CategoryFilter[] = ["", "active", "hidden", "pictured"];

function categoriesHref(filter: CategoryFilter, q: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/categories?${qs}` : "/admin/categories";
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

const summaryCards: { key: "all" | "active" | "hidden" | "pictured"; filter: CategoryFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Categories", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "active", filter: "active", label: "Visible in Store", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "hidden", filter: "hidden", label: "Hidden", dot: "bg-[#64748b]", tone: "bg-[#f1f5f9] text-[#475569]" },
  { key: "pictured", filter: "pictured", label: "With Picture", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
];

export default async function AdminCategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  const raw = await searchParams;
  const { q, page } = await listParams(searchParams);
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: CategoryFilter = allowedFilters.includes(rawFilter as CategoryFilter) ? (rawFilter as CategoryFilter) : "";

  const [{ rows, total }, counts] = await Promise.all([
    listAdminCategories(q, filter, page),
    categoryCounts(),
  ]);

  const tabs: CategoryTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "active", label: "Visible", count: counts.active },
    { value: "hidden", label: "Hidden", count: counts.hidden },
    { value: "pictured", label: "With picture", count: counts.pictured },
  ];

  let featuredShown = 0;
  const featuredIds = new Set<string>();
  if (page === 1 && !q && (!filter || filter === "active" || filter === "pictured")) {
    for (const c of rows) {
      if (c.active && c.image && featuredShown < 6) {
        featuredIds.add(c.id);
        featuredShown++;
      }
    }
  }

  return (
    <>
      <AdminHeader
        title="Categories"
        intro={`${total} ${total === 1 ? "category" : "categories"} · The first six visible categories with a picture appear on the home page.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/categories"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
        <Link href="/admin/categories/new" className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add category
        </Link>
      </AdminHeader>

      {/* Compact Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const active = filter === card.filter && !q;
          return (
            <AdminStaggerItem key={card.key}>
              <AdminInteractiveCard>
                <Link
                  href={categoriesHref(card.filter, q)}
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

      <CategoriesToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <>
          {/* Desktop Table */}
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="Categories" head={["Category", "Tagline", "Order", "Products", "Visibility", ""]}>
              {rows.map((c) => {
                const isHome = featuredIds.has(c.id);
                return (
                  <tr key={c.id} className="group relative transition-colors hover:bg-mint/55">
                    <td className="min-w-56">
                      <div className="flex items-center gap-3">
                        {c.image ? (
                          <Image
                            src={c.image.url}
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
                            href={`/admin/categories/${c.id}`}
                            className="line-clamp-1 font-semibold text-pine-deep underline-offset-4 after:absolute after:inset-0 hover:underline"
                          >
                            {c.name}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-pine/55">
                            <span className="truncate">/shop/{c.slug}</span>
                            {isHome && (
                              <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e]">
                                Home featured
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-xs">
                      <span className={`line-clamp-2 text-sm ${c.tagline ? "text-pine/80" : "text-pine/40"}`}>
                        {c.tagline || "No tagline"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap">
                      <span className="inline-flex rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold tabular-nums text-pine">
                        #{c.position}
                      </span>
                    </td>
                    <td className="whitespace-nowrap">
                      <span className="inline-flex rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold tabular-nums text-pine">
                        {c.products} {c.products === 1 ? "product" : "products"}
                      </span>
                    </td>
                    <td>
                      <VisibilityBadge active={c.active} />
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

          {/* Mobile Cards */}
          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((c) => {
              const isHome = featuredIds.has(c.id);
              return (
                <AdminStaggerItem key={c.id}>
                  <Link
                    href={`/admin/categories/${c.id}`}
                    className="block rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)] transition active:scale-[0.99]"
                  >
                    <div className="flex items-start gap-3">
                      {c.image ? (
                        <Image
                          src={c.image.url}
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
                          <b className="line-clamp-1 text-sm font-bold text-pine-deep">{c.name}</b>
                          <VisibilityBadge active={c.active} />
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-pine/70">{c.tagline || `/shop/${c.slug}`}</p>
                        {isHome && (
                          <span className="mt-1.5 inline-block rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e]">
                            Home featured
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-mist/70 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white px-2 py-0.5 font-semibold tabular-nums text-pine">#{c.position}</span>
                        <span className="font-semibold text-pine-deep">
                          {c.products} {c.products === 1 ? "product" : "products"}
                        </span>
                      </div>
                      <span aria-hidden="true" className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-pine ring-1 ring-pine/15">
                        Edit →
                      </span>
                    </div>
                  </Link>
                </AdminStaggerItem>
              );
            })}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q || filter ? "No categories match your current filter." : "Nothing here yet. Add your first category."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
