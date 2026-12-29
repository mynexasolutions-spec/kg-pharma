import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CustomersToolbar, type CustomerTab } from "@/components/admin/customers-toolbar";
import { AdminFade, AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { RoleButton } from "@/components/admin/row-actions";
import { AdminHeader, Nothing, Pager, Table } from "@/components/admin/ui";
import { formatDate, money } from "@/lib/format";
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

function initials(name: string, email: string) {
  const src = (name || email).trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "C";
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
        intro={`${total} ${total === 1 ? "account" : "accounts"} matching · Guest orders appear under Orders.`}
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
        <>
          {/* Desktop Table */}
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="Customers" head={["Customer & Shop", "Contact & Address", "Licence & GST", "Docs", "Joined", "Orders", "Spent", "Access"]}>
              {rows.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-mint/50">
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          c.role === "admin" ? "bg-pine text-white" : "bg-mint text-pine"
                        }`}
                      >
                        {initials(c.shop_name || c.name, c.email)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-semibold text-pine-deep">{c.shop_name || c.name || "No name"}</span>
                          {c.role === "admin" && (
                            <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e]">
                              Admin
                            </span>
                          )}
                        </div>
                        {(c.shop_owner_name || (c.shop_name && c.name)) && (
                          <span className="block truncate text-xs text-pine/70">
                            {[c.shop_owner_name && `Owner: ${c.shop_owner_name}`, c.shop_name && c.name].filter(Boolean).join(" · ")}
                          </span>
                        )}
                        {c.orders >= 2 && (
                          <span className="text-[11px] font-medium text-leaf">Repeat buyer</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="block font-medium text-pine-deep">{c.email}</span>
                    <span className="block text-xs text-pine/65">{[c.phone, c.city].filter(Boolean).join(" · ") || "No phone or city"}</span>
                    {c.street && <span className="block max-w-56 truncate text-xs text-pine/60" title={c.street}>{c.street}</span>}
                  </td>
                  <td className="text-xs text-pine/75">
                    {c.licence_no_1 || c.licence_no_2 ? (
                      <span className="block font-medium text-pine-deep">
                        {[c.licence_no_1, c.licence_no_2].filter(Boolean).join(" · ")}
                      </span>
                    ) : (
                      <span className="text-pine/45">No licence</span>
                    )}
                    {c.gst_number && <span className="block text-[11px] text-pine/65">GST: {c.gst_number}</span>}
                  </td>
                  <td>
                    {c.licence_photo || c.shop_photo ? (
                      <div className="flex items-center gap-1.5">
                        {c.licence_photo && (
                          <a
                            href={c.licence_photo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View shop licence photo"
                            className="relative block size-9 overflow-hidden rounded-lg border border-pine/20 bg-mist transition hover:ring-2 hover:ring-leaf"
                          >
                            <Image src={c.licence_photo.url} alt="Shop licence" fill sizes="36px" className="object-cover" />
                          </a>
                        )}
                        {c.shop_photo && (
                          <a
                            href={c.shop_photo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View shop photo"
                            className="relative block size-9 overflow-hidden rounded-lg border border-pine/20 bg-mist transition hover:ring-2 hover:ring-leaf"
                          >
                            <Image src={c.shop_photo.url} alt="Shop" fill sizes="36px" className="object-cover" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-pine/45">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap text-xs text-pine/75 sm:text-sm">{formatDate(c.created_at)}</td>
                  <td>
                    {c.orders ? (
                      <Link
                        href={`/admin/orders?q=${encodeURIComponent(c.email)}`}
                        className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-pine transition hover:bg-pine hover:text-white"
                      >
                        {c.orders} {c.orders === 1 ? "order" : "orders"} →
                      </Link>
                    ) : (
                      <span className="text-xs text-pine/45">0 orders</span>
                    )}
                  </td>
                  <td className="font-bold tabular-nums text-pine-deep">{money(c.spent)}</td>
                  <td className="whitespace-nowrap">
                    {c.id === me.id ? (
                      <span className="inline-flex rounded-full bg-pine px-2.5 py-1 text-xs font-semibold text-white">Admin (you)</span>
                    ) : (
                      <RoleButton id={c.id} name={c.name || c.email} admin={c.role === "admin"} />
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          </AdminFade>

          {/* Mobile Cards */}
          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((c) => (
              <AdminStaggerItem key={c.id}>
                <div className="rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          c.role === "admin" ? "bg-pine text-white" : "bg-mint text-pine"
                        }`}
                      >
                        {initials(c.shop_name || c.name, c.email)}
                      </span>
                      <div className="min-w-0">
                        <b className="block truncate text-sm text-pine-deep">{c.shop_name || c.name || "No name"}</b>
                        <span className="block truncate text-xs text-pine/70">{c.email}</span>
                      </div>
                    </div>
                    {c.role === "admin" ? (
                      <span className="shrink-0 rounded-full bg-pine px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        {c.id === me.id ? "You" : "Admin"}
                      </span>
                    ) : c.orders >= 2 ? (
                      <span className="shrink-0 rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-pine">
                        Repeat
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 text-xs text-pine/65">
                    {[
                      c.shop_owner_name && `Owner: ${c.shop_owner_name}`,
                      c.phone,
                      c.city,
                      `Joined ${formatDate(c.created_at)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {c.street && <p className="mt-1 text-xs text-pine/65">{c.street}</p>}
                  {(c.licence_no_1 || c.licence_no_2 || c.gst_number) && (
                    <p className="mt-1 text-xs text-pine/75">
                      {[
                        (c.licence_no_1 || c.licence_no_2) && `Licence: ${[c.licence_no_1, c.licence_no_2].filter(Boolean).join(" / ")}`,
                        c.gst_number && `GST: ${c.gst_number}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {(c.licence_photo || c.shop_photo) && (
                    <div className="mt-2 flex items-center gap-2">
                      {c.licence_photo && (
                        <a
                          href={c.licence_photo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-pine/15 bg-mist px-2 py-1 text-[11px] font-semibold text-pine"
                        >
                          <span className="relative block size-5 overflow-hidden rounded">
                            <Image src={c.licence_photo.url} alt="Shop licence" fill sizes="20px" className="object-cover" />
                          </span>
                          Licence Photo
                        </a>
                      )}
                      {c.shop_photo && (
                        <a
                          href={c.shop_photo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-pine/15 bg-mist px-2 py-1 text-[11px] font-semibold text-pine"
                        >
                          <span className="relative block size-5 overflow-hidden rounded">
                            <Image src={c.shop_photo.url} alt="Shop" fill sizes="20px" className="object-cover" />
                          </span>
                          Shop Photo
                        </a>
                      )}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-mist/70 px-3 py-2">
                    <div className="flex items-center gap-3 text-xs">
                      <span>
                        {c.orders ? (
                          <Link href={`/admin/orders?q=${encodeURIComponent(c.email)}`} className="font-bold text-leaf underline underline-offset-4">
                            {c.orders} {c.orders === 1 ? "order" : "orders"}
                          </Link>
                        ) : (
                          <span className="text-pine/55">0 orders</span>
                        )}
                      </span>
                      <span>
                        Spent: <b className="tabular-nums text-pine-deep">{money(c.spent)}</b>
                      </span>
                    </div>
                    {c.id !== me.id && <RoleButton id={c.id} name={c.name || c.email} admin={c.role === "admin"} />}
                  </div>
                </div>
              </AdminStaggerItem>
            ))}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q || filter ? "No customers match your current filter." : "No customers yet."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
