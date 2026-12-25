import Link from "next/link";
import { SalesChart } from "@/components/admin/sales-chart";
import { AdminHeader, Card, StatusBadge } from "@/components/admin/ui";
import { formatDateTime, money, TIME_ZONE } from "@/lib/format";
import { getStats, listOrders } from "@/lib/server/admin";

export default async function OverviewPage() {
  const [stats, recent] = await Promise.all([getStats(TIME_ZONE), listOrders("", "", 1, 6)]);
  const change = stats.revenuePrevious30 ? Math.round((stats.revenue30 / stats.revenuePrevious30 - 1) * 100) : null;
  const tiles = [
    { label: "Sales, last 30 days", value: money(stats.revenue30), note: change === null ? "No sales in the 30 days before" : `${change >= 0 ? "Up" : "Down"} ${Math.abs(change)}% on the 30 days before`, href: "/admin/orders" },
    { label: "Orders, last 30 days", value: stats.orders30, note: `${stats.ordersToday} today`, href: "/admin/orders" },
    { label: "Waiting to be packed", value: stats.toPrepare, note: stats.toPrepare ? "Open the list" : "All caught up", href: "/admin/orders?status=received" },
    { label: "Customers", value: stats.customers, note: "With an account", href: "/admin/customers" },
  ];
  const todo = [
    stats.pendingReviews > 0 && { text: `${stats.pendingReviews} product ${stats.pendingReviews === 1 ? "review" : "reviews"} to check`, href: "/admin/reviews" },
    stats.newMessages > 0 && { text: `${stats.newMessages} new ${stats.newMessages === 1 ? "message" : "messages"}`, href: "/admin/messages" },
  ].filter((t) => t !== false);
  return (
    <>
      <AdminHeader title="Overview" />
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="block h-full rounded-2xl border border-pine/12 bg-white p-4 hover:border-pine/50 sm:p-5">
              <span className="block text-sm">{t.label}</span>
              <b className="mt-1 block text-2xl tracking-tight sm:text-3xl">{t.value}</b>
              <span className="mt-1 block text-sm">{t.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      {todo.length > 0 && <ul className="mt-4 flex flex-wrap gap-3">{todo.map((t) => <li key={t.href}><Link href={t.href} className="flex h-10 items-center rounded-full bg-cream px-4 text-sm font-semibold underline-offset-4 hover:underline">{t.text}</Link></li>)}</ul>}
      <Card title="Sales by day, last 14 days" className="mt-4"><SalesChart days={stats.days} /></Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Latest orders" className="lg:row-span-2">
          {recent.rows.length ? (
            <ul className="divide-y divide-pine/10">
              {recent.rows.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.number}`} className="flex items-center justify-between gap-3 py-3 text-sm underline-offset-4 hover:underline">
                    <span className="min-w-0"><b className="block truncate">{o.name}</b>{o.number}, {formatDateTime(o.created_at)}</span>
                    <span className="shrink-0 text-right"><b className="mb-1 block tabular-nums">{money(o.total)}</b><StatusBadge status={o.status} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p>No orders yet.</p>}
        </Card>
        <Card title="Running low">
          {stats.lowStock.length ? <ul className="divide-y divide-pine/10 text-sm">{stats.lowStock.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between gap-3 py-2.5 underline-offset-4 hover:underline"><span>{p.name}</span><b className="shrink-0">{p.stock ? `${p.stock} left` : "Sold out"}</b></Link></li>)}</ul> : <p>Everything has more than 10 in stock.</p>}
        </Card>
        <Card title="Best sellers, last 30 days">
          {stats.topProducts.length ? <ul className="divide-y divide-pine/10 text-sm">{stats.topProducts.map((p) => <li key={p.name} className="flex justify-between gap-3 py-2.5"><span>{p.name}</span><span className="shrink-0 tabular-nums"><b>{p.sold} sold</b>, {money(p.total)}</span></li>)}</ul> : <p>Your best sellers will show here after the first orders.</p>}
        </Card>
      </div>
    </>
  );
}
