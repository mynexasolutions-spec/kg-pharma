import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFade, AdminProgressBar } from "@/components/admin/motion";
import { OrderActions } from "@/components/admin/row-actions";
import { AdminHeader, Card, StatusBadge } from "@/components/admin/ui";
import { SummaryRow } from "@/components/cart-parts";
import { ProductImage } from "@/components/product-image";
import { formatDateTime, money } from "@/lib/format";
import { getOrder } from "@/lib/server/admin";
import { orderStatuses, statusLabels } from "@/lib/types";

export const metadata: Metadata = { title: "Order" };

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "C";
}

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[number]">) {
  const order = await getOrder((await params).number);
  if (!order) notFound();

  const steps = orderStatuses.filter((s) => s !== "cancelled");
  const currentStep = steps.indexOf(order.status as (typeof steps)[number]);
  const progress = currentStep >= 0 ? (currentStep / (steps.length - 1)) * 100 : 0;
  const itemCount = order.order_items.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <>
      <AdminHeader
        title={`Order ${order.number}`}
        intro={`Placed ${formatDateTime(order.created_at)} · ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
        back={{ name: "Orders", href: "/admin/orders" }}
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            order.paid
              ? "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25"
              : order.status === "cancelled"
                ? "bg-[#f1f5f9] text-[#64748b]"
                : order.payment_method === "prepaid"
                  ? "bg-[#e0f2fe] text-[#075985] ring-1 ring-[#075985]/20"
                  : "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/25"
          }`}
        >
          {order.paid
            ? order.payment_method === "prepaid"
              ? `Prepaid · Paid${order.payment_ref ? ` (${order.payment_ref})` : ""}`
              : "Paid"
            : order.status === "cancelled"
              ? "No payment"
              : order.payment_method === "prepaid"
                ? `Prepaid${order.payment_ref ? ` · Ref: ${order.payment_ref}` : ""}`
                : "Cash due"}
        </span>
        <StatusBadge status={order.status} />
      </AdminHeader>

      {order.status !== "cancelled" ? (
        <AdminFade delay={0.04} className="mb-4 rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04)] sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-pine/70">
            <span>Fulfillment Progress</span>
            <span className="rounded-full bg-mint px-2.5 py-0.5 text-pine">{statusLabels[order.status]}</span>
          </div>
          <AdminProgressBar percent={progress} />
          <ol className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
            {steps.map((s, idx) => {
              const reached = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <li
                  key={s}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition ${
                    isCurrent
                      ? "border-leaf/40 bg-mint/80 font-bold text-pine-deep"
                      : reached
                        ? "border-pine/10 bg-mist/60 font-semibold text-pine"
                        : "border-transparent bg-mist/30 text-pine/45"
                  }`}
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                      reached ? "bg-leaf text-white" : "bg-pine/10 text-pine/50"
                    }`}
                    aria-hidden="true"
                  >
                    {reached ? "✓" : idx + 1}
                  </span>
                  <span className="truncate">{statusLabels[s]}</span>
                </li>
              );
            })}
          </ol>
        </AdminFade>
      ) : (
        <AdminFade delay={0.04} className="mb-4 flex items-center gap-3 rounded-2xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3.5 text-sm text-[#475569]">
          <span className="size-2 shrink-0 rounded-full bg-[#64748b]" aria-hidden="true" />
          <p>
            This order was cancelled and its items were returned to stock.
            {order.paid ? " Payment was marked as paid — remember to issue a refund." : ""}
          </p>
        </AdminFade>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="grid min-w-0 gap-4 lg:col-span-7 xl:col-span-8">
          <AdminFade delay={0.08}>
            <Card title="Order Items" subtitle={`${order.order_items.length} ${order.order_items.length === 1 ? "product" : "products"} · ${itemCount} total units`}>
              <ul className="divide-y divide-pine/8">
                {order.order_items.map((l) => (
                  <li key={l.id} className="flex items-center gap-3.5 py-3 text-sm">
                    <ProductImage src={l.image} sizes="64px" className="size-14 shrink-0 rounded-xl border border-pine/10 bg-mist p-1 sm:size-16" />
                    <div className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-pine-deep">{l.name}</span>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-pine/65">
                        <span className="tabular-nums">{money(l.price)} each</span>
                        <span className="rounded-full bg-mist px-2 py-0.5 font-semibold text-pine">Qty {l.quantity}</span>
                      </div>
                    </div>
                    <b className="shrink-0 text-sm tabular-nums text-pine-deep sm:text-base">{money(l.price * l.quantity)}</b>
                  </li>
                ))}
              </ul>

              <div className="mt-3 rounded-2xl bg-mist/70 p-4">
                <dl className="space-y-2 text-sm">
                  <SummaryRow label="Subtotal">{money(order.subtotal)}</SummaryRow>
                  {order.discount > 0 && (
                    <SummaryRow label={`Discount (${order.promo_code})`}>
                      <span className="font-semibold text-leaf">−{money(order.discount)}</span>
                    </SummaryRow>
                  )}
                  <SummaryRow label="Delivery">
                    {order.shipping ? money(order.shipping) : <span className="font-semibold text-leaf">Free</span>}
                  </SummaryRow>
                  <div className="flex items-baseline justify-between border-t border-pine/10 pt-2.5">
                    <dt className="text-base font-bold text-pine-deep">Total</dt>
                    <dd className="text-lg font-bold tabular-nums text-pine-deep">{money(order.total)}</dd>
                  </div>
                </dl>
              </div>
            </Card>
          </AdminFade>

          <AdminFade delay={0.12}>
            <Card title="Timeline" subtitle="Status change history">
              <ol className="relative space-y-3.5 pl-5 text-sm before:absolute before:top-2 before:bottom-2 before:left-1.5 before:w-px before:bg-pine/15">
                {order.order_events.map((e, i) => (
                  <li key={i} className="relative flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`absolute -left-5 top-1.5 size-3 rounded-full border-2 border-white ${
                        e.status === "cancelled" ? "bg-[#64748b] ring-1 ring-[#64748b]/30" : "bg-leaf ring-1 ring-leaf/30"
                      }`}
                      aria-hidden="true"
                    />
                    <b className="font-semibold text-pine-deep">{statusLabels[e.status]}</b>
                    <span className="text-xs text-pine/65">{formatDateTime(e.created_at)}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </AdminFade>
        </div>

        <div className="grid min-w-0 gap-4 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
          <AdminFade delay={0.1}>
            <Card title="Update Order" subtitle="Change fulfillment or payment state">
              <OrderActions id={order.id} status={order.status} paid={order.paid} />
            </Card>
          </AdminFade>

          <AdminFade delay={0.14}>
            <Card title="Customer & Delivery">
              <div className="flex items-center gap-3 border-b border-pine/8 pb-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-pine">
                  {initials(order.name)}
                </span>
                <div className="min-w-0">
                  <b className="block truncate text-base text-pine-deep">{order.name}</b>
                  <span className="text-xs font-medium text-pine/65">
                    {order.user_id ? "Registered account" : "Guest checkout"}
                  </span>
                </div>
              </div>

              <address className="mt-3.5 break-words text-sm not-italic leading-relaxed text-pine/85">
                <span className="block font-medium text-pine-deep">{order.street}</span>
                <span>{order.city}</span>
              </address>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <a
                  href={`tel:${order.phone}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-mint px-3.5 text-xs font-semibold text-pine transition hover:bg-pine hover:text-white"
                >
                  Call {order.phone}
                </a>
                {order.email && (
                  <a
                    href={`mailto:${order.email}`}
                    className="inline-flex h-9 max-w-full items-center gap-1.5 truncate rounded-full bg-mist px-3.5 text-xs font-semibold text-pine transition hover:bg-pine hover:text-white"
                  >
                    <span className="truncate">{order.email}</span>
                  </a>
                )}
              </div>

              {order.note && (
                <div className="mt-3.5 rounded-xl border border-amber/30 bg-cream p-3 text-xs leading-relaxed text-pine-deep">
                  <b className="block font-bold">Delivery note</b>
                  <p className="mt-0.5">{order.note}</p>
                </div>
              )}
            </Card>
          </AdminFade>
        </div>
      </div>
    </>
  );
}
