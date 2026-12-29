import type { Metadata } from "next";
import Link from "next/link";
import { AdminFade, AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { OrdersToolbar } from "@/components/admin/orders-toolbar";
import { AdminHeader, Nothing, Pager, StatusBadge, Table } from "@/components/admin/ui";
import { formatDateTime, money } from "@/lib/format";
import { listOrders, listParams, orderCounts, PAGE_SIZE } from "@/lib/server/admin";
import { orderStatuses, statusLabels, type OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "OR";
}

function PaymentPill({
  paid,
  status,
  paymentMethod,
  paymentRef,
}: {
  paid: boolean;
  status: OrderStatus;
  paymentMethod?: "cod" | "prepaid";
  paymentRef?: string;
}) {
  if (paid) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">
        <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
        {paymentMethod === "prepaid" ? "Prepaid · Paid" : "Paid"}
      </span>
    );
  }
  if (status === "cancelled") {
    return <span className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">None</span>;
  }
  if (paymentMethod === "prepaid") {
    return (
      <span
        title={paymentRef ? `UTR/Ref: ${paymentRef}` : undefined}
        className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-xs font-semibold text-[#075985]"
      >
        <span className="size-1.5 rounded-full bg-[#0284c7]" aria-hidden="true" />
        Prepaid{paymentRef ? ` · ${paymentRef}` : ""}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4de] px-2.5 py-0.5 text-xs font-semibold text-[#854d0e]">
      <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
      Cash due
    </span>
  );
}

const pipelineCards: { key: "all" | OrderStatus; label: string; dot: string; tone: string }[] = [
  { key: "all", label: "All Orders", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "received", label: "To Pack", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
  { key: "packed", label: "Packed", dot: "bg-[#3b82f6]", tone: "bg-[#e8f0fe] text-[#1e40af]" },
  { key: "shipped", label: "On its way", dot: "bg-[#0284c7]", tone: "bg-[#e0f2fe] text-[#075985]" },
  { key: "delivered", label: "Delivered", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const params = await listParams(searchParams);
  const status = orderStatuses.includes(params.status as OrderStatus) ? params.status : "";
  const { q, page } = params;
  const [{ rows, total }, counts] = await Promise.all([listOrders(q, status, page), orderCounts()]);

  const tabs: { value: string; label: string; count: number }[] = [
    { value: "", label: "All", count: counts.all },
    ...orderStatuses.map((s) => ({ value: s, label: statusLabels[s], count: counts[s] })),
  ];

  const filterHref = (nextStatus: string, keepQuery = true) => {
    const sp = new URLSearchParams();
    if (nextStatus) sp.set("status", nextStatus);
    if (keepQuery && q) sp.set("q", q);
    const qs = sp.toString();
    return qs ? `?${qs}` : "/admin/orders";
  };

  return (
    <>
      <AdminHeader
        title="Orders"
        intro={`${total} ${total === 1 ? "order" : "orders"}${status ? ` in ${statusLabels[status as OrderStatus]}` : ""}${q ? ` matching “${q}”` : ""}`}
      >
        {(q || status) && (
          <Link
            href="/admin/orders"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
      </AdminHeader>

      {/* Compact Pipeline Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {pipelineCards.map((card) => {
          const isAll = card.key === "all";
          const active = isAll ? status === "" : status === card.key;
          return (
            <AdminStaggerItem key={card.key} className={isAll ? "col-span-2 sm:col-span-1" : undefined}>
              <AdminInteractiveCard>
                <Link
                  href={filterHref(isAll ? "" : card.key)}
                  aria-current={active ? "true" : undefined}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                    active
                      ? "border-pine bg-pine text-white shadow-xs"
                      : "border-pine/10 bg-white text-pine-deep shadow-2xs hover:border-leaf/40 hover:bg-mint/40"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`grid size-4 shrink-0 place-items-center rounded-full ${active ? "bg-white/15" : card.tone}`}
                      aria-hidden="true"
                    >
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

      {/* Unified Search & Status Filter Toolbar */}
      <OrdersToolbar q={q} status={status} tabs={tabs} />

      {rows.length ? (
        <>
          {/* Desktop Table */}
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="Orders" head={["Order", "Customer", "Placed", "Payment", "Status", "Total"]}>
              {rows.map((o) => (
                <tr key={o.id} className="group relative transition-colors hover:bg-mint/55">
                  <td>
                    <Link
                      href={`/admin/orders/${o.number}`}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap font-bold text-pine-deep underline-offset-4 after:absolute after:inset-0 hover:underline"
                    >
                      <span>{o.number}</span>
                    </Link>
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-pine">
                        {initials(o.name)}
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate font-semibold text-pine-deep">{o.name}</span>
                        <span className="block truncate text-xs text-pine/65">
                          {o.city} · {o.phone}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-xs text-pine/75 sm:text-sm">{formatDateTime(o.created_at)}</td>
                  <td className="whitespace-nowrap">
                    <PaymentPill paid={o.paid} status={o.status} paymentMethod={o.payment_method} paymentRef={o.payment_ref} />
                  </td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <b className="font-bold tabular-nums text-pine-deep">{money(o.total)}</b>
                      <span aria-hidden="true" className="text-pine/35 transition-transform group-hover:translate-x-0.5 group-hover:text-pine">
                        →
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          </AdminFade>

          {/* Mobile Cards */}
          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((o) => (
              <AdminStaggerItem key={o.id}>
                <Link
                  href={`/admin/orders/${o.number}`}
                  className="block rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)] transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-pine/8 pb-2.5">
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-pine-deep">{o.number}</span>
                      <span className="ml-2 text-[11px] text-pine/60">{formatDateTime(o.created_at)}</span>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-pine">
                      {initials(o.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-pine-deep">{o.name}</span>
                      <span className="block truncate text-xs text-pine/65">
                        {o.city} · {o.phone}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-mist/70 px-3 py-2">
                    <PaymentPill paid={o.paid} status={o.status} paymentMethod={o.payment_method} paymentRef={o.payment_ref} />
                    <div className="flex items-center gap-1.5">
                      <b className="text-base tabular-nums text-pine-deep">{money(o.total)}</b>
                      <span aria-hidden="true" className="text-xs font-bold text-leaf">→</span>
                    </div>
                  </div>
                </Link>
              </AdminStaggerItem>
            ))}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q || status ? "No orders match your current filter." : "No orders yet. They will appear here as soon as someone checks out."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, status }} />
    </>
  );
}
