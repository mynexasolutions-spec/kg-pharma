import type { Metadata } from "next";
import Link from "next/link";
import { AdminFade, AdminInteractiveCard, AdminProgressBar, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { PromosToolbar, type PromoTab } from "@/components/admin/promos-toolbar";
import { AdminHeader, Nothing, Pager, Table } from "@/components/admin/ui";
import { formatDate, money } from "@/lib/format";
import { listAdminPromos, listParams, PAGE_SIZE, promoCounts, type PromoFilter } from "@/lib/server/admin";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "Promo Codes" };

const allowedFilters: readonly PromoFilter[] = ["", "active", "inactive", "first_order", "expired"];

function promosHref(filter: PromoFilter, q: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/promos?${qs}` : "/admin/promos";
}

function PromoStatusBadge({ active, expired }: { active: boolean; expired: boolean }) {
  if (expired) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#fdecea] px-2.5 py-0.5 text-xs font-semibold text-[#8c1d13]">
        <span className="size-1.5 rounded-full bg-[#dc2626]" aria-hidden="true" />
        Expired
      </span>
    );
  }
  return active ? (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">
      <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#64748b]">
      <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden="true" />
      Inactive
    </span>
  );
}

const summaryCards: { key: "all" | "active" | "first_order" | "inactive"; filter: PromoFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Codes", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "active", filter: "active", label: "Active", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "first_order", filter: "first_order", label: "First Order", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
  { key: "inactive", filter: "inactive", label: "Inactive", dot: "bg-[#64748b]", tone: "bg-[#f1f5f9] text-[#475569]" },
];

export default async function AdminPromosPage({ searchParams }: PageProps<"/admin/promos">) {
  const raw = await searchParams;
  const { q, page } = await listParams(searchParams);
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: PromoFilter = allowedFilters.includes(rawFilter as PromoFilter) ? (rawFilter as PromoFilter) : "";

  const [{ rows, total }, counts] = await Promise.all([listAdminPromos(q, filter, page), promoCounts()]);
  const nowMs = new Date().getTime();

  const tabs: PromoTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "active", label: "Active", count: counts.active },
    { value: "first_order", label: "First order", count: counts.first_order },
    { value: "expired", label: "Expired", count: counts.expired },
    { value: "inactive", label: "Inactive", count: counts.inactive },
  ];

  return (
    <>
      <AdminHeader
        title="Promo Codes"
        intro={`${total} ${total === 1 ? "promo code" : "promo codes"} · Discounts customers can apply at checkout.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/promos"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
        <Link href="/admin/promos/new" className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add promo code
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
                  href={promosHref(card.filter, q)}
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

      <PromosToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <>
          {/* Desktop Table */}
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="Promo Codes" head={["Code", "Discount", "Rules & Expiry", "Usage", "Status", ""]}>
              {rows.map((p) => {
                const expired = !!p.expires_at && new Date(p.expires_at).getTime() < nowMs;
                const usagePct = p.max_uses ? (p.used / p.max_uses) * 100 : 0;
                return (
                  <tr key={p.id} className="group relative transition-colors hover:bg-mint/55">
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/promos/${p.id}`}
                          className="inline-flex rounded-lg border border-pine/15 bg-mint px-2.5 py-1 font-mono text-sm font-bold tracking-wide text-pine-deep underline-offset-4 after:absolute after:inset-0 hover:underline"
                        >
                          {p.code}
                        </Link>
                        {p.first_order_only && (
                          <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e]">
                            First order
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="inline-flex rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-bold tabular-nums text-pine">
                        {p.percent}% OFF
                      </span>
                    </td>
                    <td className="text-xs text-pine/75">
                      <span className="block font-medium text-pine-deep">
                        {p.min_subtotal > 0 ? `Min order ${money(p.min_subtotal)}` : "No minimum order"}
                      </span>
                      <span className="mt-0.5 block">
                        {p.expires_at ? `${expired ? "Expired" : "Ends"} ${formatDate(p.expires_at)}` : "No expiry date"}
                      </span>
                    </td>
                    <td className="min-w-32">
                      <div className="text-xs font-semibold tabular-nums text-pine-deep">
                        {p.used} {p.max_uses ? `/ ${p.max_uses} uses` : "used · Unlimited"}
                      </div>
                      {p.max_uses && (
                        <div className="mt-1.5 max-w-28">
                          <AdminProgressBar percent={usagePct} className={usagePct >= 100 ? "bg-[#dc2626]" : "bg-leaf"} />
                        </div>
                      )}
                    </td>
                    <td>
                      <PromoStatusBadge active={p.active} expired={expired} />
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
            {rows.map((p) => {
              const expired = !!p.expires_at && new Date(p.expires_at).getTime() < nowMs;
              const usagePct = p.max_uses ? (p.used / p.max_uses) * 100 : 0;
              return (
                <AdminStaggerItem key={p.id}>
                  <Link
                    href={`/admin/promos/${p.id}`}
                    className="block rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)] transition active:scale-[0.99]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate rounded-lg border border-pine/15 bg-mint px-2.5 py-1 font-mono text-sm font-bold tracking-wide text-pine-deep">
                          {p.code}
                        </span>
                        <span className="shrink-0 rounded-full bg-[#e3f9ec] px-2 py-0.5 text-xs font-bold tabular-nums text-pine">
                          {p.percent}% OFF
                        </span>
                      </div>
                      <PromoStatusBadge active={p.active} expired={expired} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-pine/75">
                      <span>{p.min_subtotal > 0 ? `Min ${money(p.min_subtotal)}` : "No minimum"}</span>
                      <span>·</span>
                      <span>{p.expires_at ? `${expired ? "Expired" : "Ends"} ${formatDate(p.expires_at)}` : "No expiry"}</span>
                      {p.first_order_only && (
                        <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e]">First order</span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-mist/70 px-3 py-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold tabular-nums text-pine-deep">
                          {p.used} {p.max_uses ? `/ ${p.max_uses} uses` : "used"}
                        </span>
                        {p.max_uses && (
                          <div className="mt-1">
                            <AdminProgressBar percent={usagePct} className={usagePct >= 100 ? "bg-[#dc2626]" : "bg-leaf"} />
                          </div>
                        )}
                      </div>
                      <span aria-hidden="true" className="shrink-0 rounded-full bg-white px-2.5 py-0.5 font-semibold text-pine ring-1 ring-pine/15">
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
        <Nothing>{q || filter ? "No promo codes match your current filter." : "Nothing here yet. Add your first promo code."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
