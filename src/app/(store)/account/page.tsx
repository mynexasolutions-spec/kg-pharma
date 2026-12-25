import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState, Loading } from "@/components/cart-parts";
import { ProfileForm } from "@/components/customer-forms";
import { PageBody, PageHeader } from "@/components/page-header";
import { formatDate, money } from "@/lib/format";
import { requireUser } from "@/lib/server/auth";
import { ordersOf } from "@/lib/server/orders";
import { getSettings } from "@/lib/server/queries";
import { statusLabels } from "@/lib/types";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };

async function Account() {
  const user = await requireUser("/account");
  const [orders, settings] = await Promise.all([ordersOf(user.id), getSettings()]);
  return (
    <div className="grid items-start gap-12 lg:grid-cols-2">
      <section id="orders" aria-labelledby="orders-title">
        <h2 id="orders-title" className="text-2xl font-bold tracking-tight">Your orders</h2>
        {orders.length ? (
          <ul className="mt-4 divide-y divide-pine/10 border-y border-pine/10">
            {orders.map((o) => {
              const count = o.order_items.reduce((n, l) => n + l.quantity, 0);
              return (
                <li key={o.number}>
                  <Link href={`/order/${o.number}`} className="flex items-center justify-between gap-4 rounded-lg py-4 hover:bg-mint sm:px-2">
                    <span><b className="block">{o.number}</b><span className="text-sm">{formatDate(o.created_at)}, {count} {count === 1 ? "item" : "items"}</span></span>
                    <span className="text-right"><b className="block tabular-nums">{money(o.total)}</b><span className="text-sm">{statusLabels[o.status]}</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : <div className="mt-4"><EmptyState title="No orders yet" text="Your orders will be listed here." /></div>}
      </section>
      <section aria-labelledby="details-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="details-title" className="text-2xl font-bold tracking-tight">Your details</h2>
          {user.role === "admin" && <Link href="/admin" className={`${button.outline} h-10 px-5`}>Admin Dashboard</Link>}
        </div>
        <ProfileForm user={user} cities={settings.cities} />
      </section>
    </div>
  );
}

export default function AccountPage() {
  return (
    <>
      <PageHeader title="My Account" />
      <PageBody><Suspense fallback={<Loading />}><Account /></Suspense></PageBody>
    </>
  );
}
