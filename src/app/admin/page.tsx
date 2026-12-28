import Link from "next/link";
import { AdminFade, AdminInteractiveCard, AdminProgressBar, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { SalesChart } from "@/components/admin/sales-chart";
import { AdminHeader, Card, StatusBadge } from "@/components/admin/ui";
import { formatDateTime, money, TIME_ZONE } from "@/lib/format";
import { getStats, listOrders } from "@/lib/server/admin";

function KpiIcon({ kind }: { kind: "sales" | "orders" | "pack" | "customers" }) {
  const paths = {
    sales: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
    orders: "M5 7h14l-1.2 11a1.5 1.5 0 0 1-1.5 1.3H7.7A1.5 1.5 0 0 1 6.2 18L5 7Zm3.5 0V5.5a3.5 3.5 0 0 1 7 0V7",
    pack: "M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9M12 12 4 7.5",
    customers: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  };
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind]} />
    </svg>
  );
}

export default async function OverviewPage() {
  const [stats, recent] = await Promise.all([getStats(TIME_ZONE), listOrders("", "", 1, 6)]);
  const change = stats.revenuePrevious30 ? Math.round((stats.revenue30 / stats.revenuePrevious30 - 1) * 100) : null;

  const tiles = [
    {
      kind: "sales" as const,
      label: "Sales, last 30 days",
      value: money(stats.revenue30),
      note: change === null ? "No prior 30-day data" : `${change >= 0 ? "Up" : "Down"} ${Math.abs(change)}% vs previous 30d`,
      badge: change === null ? null : { text: `${change >= 0 ? "+" : "−"}${Math.abs(change)}%`, positive: change >= 0 },
      iconTone: "bg-mint text-leaf",
      href: "/admin/orders",
    },
    {
      kind: "orders" as const,
      label: "Orders, last 30 days",
      value: stats.orders30,
      note: `${stats.ordersToday} placed today`,
      badge: stats.ordersToday > 0 ? { text: `${stats.ordersToday} today`, positive: true } : null,
      iconTone: "bg-[#e8f0fe] text-[#1e40af]",
      href: "/admin/orders",
    },
    {
      kind: "pack" as const,
      label: "Waiting to be packed",
      value: stats.toPrepare,
      note: stats.toPrepare ? "Needs fulfillment" : "All caught up",
      badge: stats.toPrepare > 0 ? { text: "Action", positive: false } : null,
      iconTone: stats.toPrepare > 0 ? "bg-[#fff4de] text-[#9a5b00]" : "bg-mint text-leaf",
      href: "/admin/orders?status=received",
    },
    {
      kind: "customers" as const,
      label: "Customers",
      value: stats.customers,
      note: "Registered accounts",
      badge: null,
      iconTone: "bg-[#f3e8ff] text-[#6b21a8]",
      href: "/admin/customers",
    },
  ];

  const todo = [
    stats.pendingReviews > 0 && { text: `${stats.pendingReviews} product ${stats.pendingReviews === 1 ? "review" : "reviews"} to check`, href: "/admin/reviews" },
    stats.newMessages > 0 && { text: `${stats.newMessages} new ${stats.newMessages === 1 ? "message" : "messages"}`, href: "/admin/messages" },
  ].filter((t) => t !== false);

  const maxTopTotal = Math.max(...stats.topProducts.map((p) => p.total), 1);

  return (
    <>
      <AdminHeader title="Overview" intro="Store performance, pending tasks, and daily order flow." />

      {todo.length > 0 && (
        <AdminFade delay={0.03} className="mb-4 flex flex-wrap gap-2.5">
          {todo.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group inline-flex h-10 items-center gap-2.5 rounded-full border border-amber/35 bg-cream px-4 text-xs font-semibold text-pine-deep shadow-2xs transition hover:border-amber hover:shadow-sm sm:text-sm"
            >
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-amber" />
              </span>
              <span>{t.text}</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          ))}
        </AdminFade>
      )}

      <AdminStagger className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {tiles.map((t) => (
          <AdminStaggerItem key={t.label}>
            <AdminInteractiveCard className="h-full">
              <Link
                href={t.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_24px_-14px_rgb(2_79_58/0.09)] transition-colors hover:border-leaf/40 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-pine/70 sm:text-sm">{t.label}</span>
                  <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${t.iconTone}`}>
                    <KpiIcon kind={t.kind} />
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <b className="text-2xl font-bold tracking-tight tabular-nums text-pine-deep sm:text-3xl">{t.value}</b>
                  {t.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        t.badge.positive ? "bg-[#e3f9ec] text-pine" : "bg-[#fff4de] text-[#854d0e]"
                      }`}
                    >
                      {t.badge.text}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-pine/65">
                  <span>{t.note}</span>
                  <span aria-hidden="true" className="font-semibold text-leaf opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100">
                    →
                  </span>
                </div>
              </Link>
            </AdminInteractiveCard>
          </AdminStaggerItem>
        ))}
      </AdminStagger>

      <AdminFade delay={0.12} className="mt-4">
        <Card title="Sales by day" subtitle="Last 14 days revenue and order count">
          <SalesChart days={stats.days} />
        </Card>
      </AdminFade>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <AdminFade delay={0.16} className="min-w-0 xl:col-span-7">
          <Card
            title="Latest orders"
            subtitle="Most recent customer checkouts"
            action={
              <Link href="/admin/orders" className="text-xs font-semibold text-leaf underline-offset-4 hover:underline">
                View all →
              </Link>
            }
            className="h-full"
          >
            {recent.rows.length ? (
              <ul className="divide-y divide-pine/8">
                {recent.rows.map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/admin/orders/${o.number}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3 text-sm transition hover:bg-mint/60"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-pine">
                          {o.name.trim().slice(0, 2).toUpperCase() || "OR"}
                        </span>
                        <div className="min-w-0">
                          <b className="block truncate font-semibold text-pine-deep">{o.name}</b>
                          <span className="block truncate text-xs text-pine/65">
                            {o.number} · {formatDateTime(o.created_at)}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <b className="mb-1 block tabular-nums text-pine-deep">{money(o.total)}</b>
                        <StatusBadge status={o.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-pine/70">No orders yet.</p>
            )}
          </Card>
        </AdminFade>

        <div className="grid min-w-0 content-start gap-4 xl:col-span-5">
          <AdminFade delay={0.2}>
            <Card
              title="Running low"
              subtitle="Products at 10 or fewer in stock"
              action={
                <Link href="/admin/products" className="text-xs font-semibold text-leaf underline-offset-4 hover:underline">
                  Manage →
                </Link>
              }
            >
              {stats.lowStock.length ? (
                <ul className="space-y-3 text-sm">
                  {stats.lowStock.map((p, idx) => (
                    <li key={p.id}>
                      <Link href={`/admin/products/${p.id}`} className="group block rounded-xl p-1.5 transition hover:bg-mist">
                        <div className="mb-1.5 flex items-center justify-between gap-3">
                          <span className="truncate font-medium text-pine-deep group-hover:underline">{p.name}</span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                              p.stock === 0 ? "bg-[#fdecea] text-[#8c1d13]" : "bg-[#fff4de] text-[#854d0e]"
                            }`}
                          >
                            {p.stock ? `${p.stock} left` : "Sold out"}
                          </span>
                        </div>
                        <AdminProgressBar
                          percent={(p.stock / 10) * 100}
                          delay={0.1 + idx * 0.05}
                          className={p.stock === 0 ? "bg-[#dc2626]" : "bg-amber"}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl bg-mint/60 px-3.5 py-3 text-sm text-pine">Everything has more than 10 in stock.</p>
              )}
            </Card>
          </AdminFade>

          <AdminFade delay={0.24}>
            <Card title="Best sellers, last 30 days" subtitle="Ranked by revenue">
              {stats.topProducts.length ? (
                <ul className="space-y-3 text-sm">
                  {stats.topProducts.map((p, idx) => (
                    <li key={p.name} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="grid size-5 shrink-0 place-items-center rounded-md bg-pine/8 text-[11px] font-bold text-pine">
                            {idx + 1}
                          </span>
                          <span className="truncate font-medium text-pine-deep">{p.name}</span>
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-pine/75">
                          <b className="text-pine-deep">{p.sold} sold</b> · {money(p.total)}
                        </span>
                      </div>
                      <AdminProgressBar percent={(p.total / maxTopTotal) * 100} delay={0.15 + idx * 0.05} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-sm text-pine/70">Your best sellers will show here after the first orders.</p>
              )}
            </Card>
          </AdminFade>
        </div>
      </div>
    </>
  );
}
