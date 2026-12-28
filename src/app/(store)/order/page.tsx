import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState, Loading } from "@/components/cart-parts";
import { TrackForm } from "@/components/customer-forms";
import { FadeIn, StaggerItem, StaggerList } from "@/components/motion";
import { PageBody, PageHeader } from "@/components/page-header";
import { formatDate, money } from "@/lib/format";
import { getUser } from "@/lib/server/auth";
import { ordersOf } from "@/lib/server/orders";
import { statusLabels, type OrderStatus } from "@/lib/types";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "Orders", robots: { index: false } };

const statusTone: Record<OrderStatus, string> = {
  received: "bg-[#fff4de] text-[#854d0e]",
  packed: "bg-[#e8f0fe] text-[#1e40af]",
  shipped: "bg-[#e0f2fe] text-[#075985]",
  delivered: "bg-[#e3f9ec] text-pine",
  cancelled: "bg-[#f1f5f9] text-[#475569]",
};

async function OrdersContent() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="space-y-8">
        <FadeIn className="rounded-3xl border border-pine/10 bg-mist p-5 sm:p-8">
          <h2 className="text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">Track your order</h2>
          <p className="mt-1 mb-5 text-sm text-pine/75">
            Enter your order number and the phone number you used at checkout.
          </p>
          <TrackForm />
        </FadeIn>

        <div className="grid gap-4 sm:grid-cols-2">
          <FadeIn delay={0.05} className="flex flex-col justify-between rounded-3xl bg-mint p-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Ordered with an account?</h2>
              <p className="mt-1.5 text-sm text-pine/80">
                Sign in to view all your orders, delivery updates, and saved checkout details in one place.
              </p>
            </div>
            <Link href="/login?next=/order" className={`${button.primary} mt-5 w-fit`}>
              Sign In
            </Link>
          </FadeIn>

          <FadeIn delay={0.1} className="flex flex-col justify-between rounded-3xl border border-pine/12 bg-white p-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Need health essentials?</h2>
              <p className="mt-1.5 text-sm text-pine/80">
                Explore vitamins, supplements, skincare, and daily care with fast doorstep delivery.
              </p>
            </div>
            <Link href="/shop" className={`${button.outline} mt-5 h-12 w-fit px-6`}>
              Browse Shop
            </Link>
          </FadeIn>
        </div>
      </div>
    );
  }

  const orders = await ordersOf(user.id);

  return (
    <div className="space-y-10">
      <section aria-labelledby="your-orders-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 id="your-orders-heading" className="text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">
              Your orders
            </h2>
            <span className="inline-flex h-6 items-center rounded-full bg-mint px-2.5 text-xs font-bold tabular-nums text-pine">
              {orders.length}
            </span>
          </div>
          <Link href="/account" className="text-sm font-semibold text-leaf underline-offset-4 hover:underline">
            Account details →
          </Link>
        </div>

        {orders.length ? (
          <StaggerList className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {orders.map((o) => {
              const count = o.order_items.reduce((n, l) => n + l.quantity, 0);
              return (
                <StaggerItem key={o.number}>
                  <Link
                    href={`/order/${o.number}`}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-pine/12 bg-white p-4 shadow-2xs transition hover:border-leaf/45 hover:bg-mint/30 active:scale-[0.99] sm:p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <b className="text-base font-bold tracking-tight text-pine-deep">{o.number}</b>
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone[o.status]}`}>
                          {statusLabels[o.status]}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-pine/70 sm:text-sm">
                        Placed {formatDate(o.created_at)} · {count} {count === 1 ? "item" : "items"}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-pine/8 pt-3">
                      <b className="text-base tabular-nums text-pine-deep">{money(o.total)}</b>
                      <span className="text-xs font-semibold text-leaf transition-transform group-hover:translate-x-0.5">
                        View order →
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerList>
        ) : (
          <EmptyState title="No orders yet" text="Once you place an order, you can track its progress here." />
        )}
      </section>

      <FadeIn delay={0.08} className="rounded-3xl border border-pine/10 bg-mist p-5 sm:p-8">
        <h2 className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Track another order</h2>
        <p className="mt-1 mb-5 text-sm text-pine/75">
          Looking for a guest order? Enter the order number and phone number used at checkout.
        </p>
        <TrackForm />
      </FadeIn>
    </div>
  );
}

export default function OrdersIndexPage() {
  return (
    <>
      <PageHeader title="Orders" intro="View your order history or track an order." />
      <PageBody>
        <Suspense fallback={<Loading />}>
          <OrdersContent />
        </Suspense>
      </PageBody>
    </>
  );
}
