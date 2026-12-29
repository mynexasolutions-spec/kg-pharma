import type { Metadata } from "next";
import Link from "next/link";
import { CustomersList } from "@/components/admin/customers-list";
import { CustomersToolbar, type CustomerTab } from "@/components/admin/customers-toolbar";
import { AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { AdminHeader, Nothing, Pager } from "@/components/admin/ui";
import { customerCounts, listCustomers, listParams, PAGE_SIZE, type CustomerFilter } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Customers" };

const allowedFilters: readonly CustomerFilter[] = ["", "customer", "admin"];

function customersHref(filter: CustomerFilter, q: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/customers?${qs}` : "/admin/customers";
}

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const raw = await searchParams;
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: CustomerFilter = allowedFilters.includes(rawFilter as CustomerFilter) ? (rawFilter as CustomerFilter) : "";

  const [me, { q, page }] = await Promise.all([requireAdmin(), listParams(searchParams)]);
  const [{ rows, total }, counts] = await Promise.all([listCustomers(q, page, filter), customerCounts()]);

  const tabs: CustomerTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "customer", label: "Customers", count: counts.customer },
    { value: "admin", label: "Admins", count: counts.admin },
  ];

  const summaryCards: { key: "all" | "customer" | "admin" | "buyers"; href: string; active: boolean; label: string; dot: string; tone: string }[] = [
    { key: "all", href: customersHref("", q), active: filter === "" && !q, label: "All Accounts", dot: "bg-pine", tone: "bg-mist text-pine" },
    { key: "customer", href: customersHref("customer", q), active: filter === "customer", label: "Customers", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
    { key: "admin", href: customersHref("admin", q), active: filter === "admin", label: "Admins", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
    { key: "buyers", href: "/admin/orders", active: false, label: "With Orders", dot: "bg-[#0284c7]", tone: "bg-[#e0f2fe] text-[#075985]" },
  ];

  return (
    <>
      <AdminHeader
        title="Customers"
        intro={`${total} ${total === 1 ? "account" : "accounts"} matching · Click any account or View Details to open full shop, licence, GST & document photos.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/customers"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
      </AdminHeader>

      {/* Compact Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <AdminStaggerItem key={card.key}>
            <AdminInteractiveCard>
              <Link
                href={card.href}
                aria-current={card.active ? "true" : undefined}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                  card.active
                    ? "border-pine bg-pine text-white shadow-xs"
                    : "border-pine/10 bg-white text-pine-deep shadow-2xs hover:border-leaf/40 hover:bg-mint/40"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`grid size-4 shrink-0 place-items-center rounded-full ${card.active ? "bg-white/15" : card.tone}`} aria-hidden="true">
                    <span className={`size-1.5 rounded-full ${card.active ? "bg-[#2fd191]" : card.dot}`} />
                  </span>
                  <span className={`truncate font-semibold ${card.active ? "text-white" : "text-pine/80"}`}>{card.label}</span>
                </span>
                <b className="shrink-0 text-sm font-bold tabular-nums sm:text-base">{counts[card.key]}</b>
              </Link>
            </AdminInteractiveCard>
          </AdminStaggerItem>
        ))}
      </AdminStagger>

      <CustomersToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <CustomersList rows={rows} myId={me.id} />
      ) : (
        <Nothing>{q || filter ? "No customers match your current filter." : "No customers yet."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
