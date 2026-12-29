import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading, SummaryRow } from "@/components/cart-parts";
import { CancelOrder } from "@/components/customer-forms";
import { PageBody, PageHeader } from "@/components/page-header";
import { ProductImage } from "@/components/product-image";
import { formatDate, formatDateTime, money } from "@/lib/format";
import { getUser } from "@/lib/server/auth";
import { findOrder } from "@/lib/server/orders";
import { orderStatuses, statusLabels } from "@/lib/types";

// The link holds a private key, so keep it out of search engines and other sites' logs.
export const metadata: Metadata = { title: "Your Order", robots: { index: false }, referrer: "no-referrer" };

async function OrderDetails({ params, searchParams }: PageProps<"/order/[number]">) {
  const [{ number }, query, user] = await Promise.all([params, searchParams, getUser()]);
  const token = typeof query.key === "string" ? query.key : undefined;
  const order = await findOrder(number, token, user?.id ?? null);
  if (!order) notFound();
  const steps = orderStatuses.filter((s) => s !== "cancelled");
  const reached = steps.indexOf(order.status as (typeof steps)[number]);
  const cancelled = order.status === "cancelled";
  const when = (status: string) => order.order_events.findLast((e) => e.status === status)?.created_at;
  return (
    <>
      {query.new && !cancelled && (
        <div className="mb-10 rounded-3xl bg-mint p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">Thank you, {order.name.split(" ")[0]}</h2>
          <p className="mt-2">We have your order. Keep the number <b>{order.number}</b> to track it with your phone number.</p>
        </div>
      )}
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Order {order.number}</h2>
          <p className="mt-1">Placed {formatDate(order.created_at)}</p>
          {cancelled ? (
            <p className="mt-6 rounded-2xl bg-mist p-5 font-semibold">This order was cancelled{when("cancelled") ? ` on ${formatDateTime(when("cancelled")!)}` : ""}.</p>
          ) : (
            <ol className="mt-6 grid gap-4 sm:grid-cols-4 sm:gap-2">
              {steps.map((s, i) => (
                <li key={s} aria-current={i === reached ? "step" : undefined} className={`border-l-4 pl-3 sm:border-l-0 sm:border-t-4 sm:pl-0 sm:pt-3 ${i <= reached ? "border-leaf" : "border-pine/15"}`}>
                  <b className="block">{statusLabels[s]}</b>
                  <span className="text-sm">{i <= reached && when(s) ? formatDateTime(when(s)!) : i <= reached ? "Done" : "Not yet"}</span>
                </li>
              ))}
            </ol>
          )}
          <ul className="mt-8 divide-y divide-pine/10 border-y border-pine/10">
            {order.order_items.map((l) => (
              <li key={l.id} className="flex items-center gap-4 py-4">
                <ProductImage src={l.image} sizes="64px" className="size-16 shrink-0 rounded-xl bg-mist p-1" />
                <span className="flex-1"><Link href={`/product/${l.slug}`} className="underline-offset-4 hover:underline">{l.name}</Link> <span className="whitespace-nowrap">× {l.quantity}</span></span>
                <b className="tabular-nums">{money(l.price * l.quantity)}</b>
              </li>
            ))}
          </ul>
        </div>
        <aside className="rounded-3xl bg-mist p-6">
          <h2 className="text-xl font-bold tracking-tight">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <SummaryRow label="Subtotal">{money(order.subtotal)}</SummaryRow>
            {order.discount > 0 && <SummaryRow label={`Discount${order.promo_code ? ` (${order.promo_code})` : ""}`}>−{money(order.discount)}</SummaryRow>}
            <SummaryRow label="Shipping">{order.shipping ? money(order.shipping) : "Free"}</SummaryRow>
          </dl>
          <p className="mt-3 flex justify-between text-lg font-bold"><span>Total</span><span className="tabular-nums">{money(order.total)}</span></p>
          <p className="mt-1 text-sm">
            {order.payment_method === "prepaid"
              ? `Prepaid${order.payment_ref ? ` (Ref: ${order.payment_ref})` : ""}${order.paid ? " · Verified" : ""}`
              : order.paid
                ? "Paid"
                : cancelled
                  ? "Nothing to pay"
                  : "Cash on delivery"}
          </p>
          <h3 className="mt-6 font-bold">Deliver to</h3>
          <address className="mt-1 break-words not-italic leading-relaxed">{order.name}<br />{order.street}<br />{order.city}<br />{order.phone}{order.note && <><br />Note: {order.note}</>}</address>
          {order.status === "received" && <CancelOrder number={order.number} token={token ?? null} />}
        </aside>
      </div>
    </>
  );
}

export default function OrderPage(props: PageProps<"/order/[number]">) {
  return (
    <>
      <PageHeader title="Your Order" trail={[{ name: "Track order", href: "/track-order" }]} />
      <PageBody><Suspense fallback={<Loading />}><OrderDetails {...props} /></Suspense></PageBody>
    </>
  );
}
