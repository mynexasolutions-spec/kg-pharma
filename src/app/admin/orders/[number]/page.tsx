import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/admin/row-actions";
import { AdminHeader, Card, StatusBadge } from "@/components/admin/ui";
import { SummaryRow } from "@/components/cart-parts";
import { ProductImage } from "@/components/product-image";
import { formatDateTime, money } from "@/lib/format";
import { getOrder } from "@/lib/server/admin";
import { statusLabels } from "@/lib/types";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[number]">) {
  const order = await getOrder((await params).number);
  if (!order) notFound();
  return (
    <>
      <AdminHeader title={order.number} intro={<>Placed {formatDateTime(order.created_at)}</>} back={{ name: "Orders", href: "/admin/orders" }}><StatusBadge status={order.status} /></AdminHeader>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="grid min-w-0 gap-4">
          <Card title="Items">
            <ul className="divide-y divide-pine/10">
              {order.order_items.map((l) => (
                <li key={l.id} className="flex items-center gap-4 py-3 text-sm">
                  <ProductImage src={l.image} sizes="56px" className="size-14 shrink-0 rounded-lg bg-mist" />
                  <span className="flex-1">{l.name}<span className="block">{money(l.price)} × {l.quantity}</span></span>
                  <b className="tabular-nums">{money(l.price * l.quantity)}</b>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-pine/12 pt-4 text-sm">
              <SummaryRow label="Subtotal">{money(order.subtotal)}</SummaryRow>
              {order.discount > 0 && <SummaryRow label={`Discount (${order.promo_code})`}>−{money(order.discount)}</SummaryRow>}
              <SummaryRow label="Delivery">{order.shipping ? money(order.shipping) : "Free"}</SummaryRow>
              <SummaryRow label={<b className="text-base">Total</b>}><b className="text-base">{money(order.total)}</b></SummaryRow>
              <SummaryRow label="Payment">{order.paid ? "Paid" : "Cash on delivery, not paid yet"}</SummaryRow>
            </dl>
          </Card>
          <Card title="History"><ol className="space-y-2 text-sm">{order.order_events.map((e, i) => <li key={i} className="flex justify-between gap-4"><b>{statusLabels[e.status]}</b><span>{formatDateTime(e.created_at)}</span></li>)}</ol></Card>
        </div>
        <div className="grid gap-4">
          <Card title="Update"><OrderActions id={order.id} status={order.status} paid={order.paid} /></Card>
          <Card title="Deliver to">
            <address className="break-words text-sm not-italic leading-relaxed"><b>{order.name}</b><br />{order.street}<br />{order.city}<br /><a href={`tel:${order.phone}`} className="underline underline-offset-4">{order.phone}</a>{order.email && <><br /><a href={`mailto:${order.email}`} className="underline underline-offset-4">{order.email}</a></>}</address>
            {order.note && <p className="mt-3 rounded-lg bg-cream p-3 text-sm"><b>Note:</b> {order.note}</p>}
            <p className="mt-3 text-sm">{order.user_id ? "Ordered with an account" : "Ordered as a guest"}</p>
          </Card>
        </div>
      </div>
    </>
  );
}
