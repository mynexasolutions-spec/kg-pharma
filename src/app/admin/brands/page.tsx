import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BrandsToolbar, type BrandTab } from "@/components/admin/brands-toolbar";
import { AdminFade, AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { AdminHeader, Nothing, Pager, Table } from "@/components/admin/ui";
import { brandCounts, listAdminBrands, listParams, PAGE_SIZE, type BrandFilter } from "@/lib/server/admin";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "Brands" };

const allowedFilters: readonly BrandFilter[] = ["", "active", "hidden", "logo"];

function brandsHref(filter: BrandFilter, q: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/brands?${qs}` : "/admin/brands";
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

const summaryCards: { key: "all" | "active" | "hidden" | "logo"; filter: BrandFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Brands", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "active", filter: "active", label: "Visible on Home", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "hidden", filter: "hidden", label: "Hidden", dot: "bg-[#64748b]", tone: "bg-[#f1f5f9] text-[#475569]" },
  { key: "logo", filter: "logo", label: "With Logo", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
];

export default async function AdminBrandsPage({ searchParams }: PageProps<"/admin/brands">) {
  const raw = await searchParams;
  const { q, page } = await listParams(searchParams);
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: BrandFilter = allowedFilters.includes(rawFilter as BrandFilter) ? (rawFilter as BrandFilter) : "";

  const [{ rows, total }, counts] = await Promise.all([listAdminBrands(q, filter, page), brandCounts()]);

  const tabs: BrandTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "active", label: "Visible", count: counts.active },
    { value: "hidden", label: "Hidden", count: counts.hidden },
    { value: "logo", label: "With logo", count: counts.logo },
  ];

  return (
    <>
      <AdminHeader
        title="Brands"
        intro={`${total} ${total === 1 ? "brand" : "brands"} · Shown in the Trusted Brands row on the home page.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/brands"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
        <Link href="/admin/brands/new" className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add brand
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
                  href={brandsHref(card.filter, q)}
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

      <BrandsToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <>
          {/* Desktop Table */}
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="Brands" head={["Brand", "Order", "Visibility", ""]}>
              {rows.map((b) => (
                <tr key={b.id} className="group relative transition-colors hover:bg-mint/55">
                  <td className="min-w-60">
                    <div className="flex items-center gap-3">
                      {b.image ? (
                        <Image
                          src={b.image.url}
                          alt=""
                          width={96}
                          height={96}
                          sizes="48px"
                          className="size-12 shrink-0 rounded-full border border-pine/10 bg-mist object-contain p-1"
                        />
                      ) : (
                        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-dashed border-pine/20 bg-mist text-[10px] font-medium text-pine/55">
                          None
                        </span>
                      )}
                      <Link
                        href={`/admin/brands/${b.id}`}
                        className="font-semibold text-pine-deep underline-offset-4 after:absolute after:inset-0 hover:underline"
                      >
                        {b.name}
                      </Link>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="inline-flex rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold tabular-nums text-pine">
                      #{b.position}
                    </span>
                  </td>
                  <td>
                    <VisibilityBadge active={b.active} />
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
              ))}
            </Table>
          </AdminFade>

          {/* Mobile Cards */}
          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((b) => (
              <AdminStaggerItem key={b.id}>
                <Link
                  href={`/admin/brands/${b.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)] transition active:scale-[0.99]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {b.image ? (
                      <Image
                        src={b.image.url}
                        alt=""
                        width={96}
                        height={96}
                        sizes="48px"
                        className="size-12 shrink-0 rounded-full border border-pine/10 bg-mist object-contain p-1"
                      />
                    ) : (
                      <span className="grid size-12 shrink-0 place-items-center rounded-full border border-dashed border-pine/20 bg-mist text-[10px] font-medium text-pine/55">
                        None
                      </span>
                    )}
                    <div className="min-w-0">
                      <b className="block truncate text-sm font-bold text-pine-deep">{b.name}</b>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold tabular-nums text-pine">#{b.position}</span>
                        <VisibilityBadge active={b.active} />
                      </div>
                    </div>
                  </div>
                  <span aria-hidden="true" className="shrink-0 rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-pine">
                    Edit →
                  </span>
                </Link>
              </AdminStaggerItem>
            ))}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q || filter ? "No brands match your current filter." : "Nothing here yet. Add your first brand."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
