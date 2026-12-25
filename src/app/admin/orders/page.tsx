import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Nothing, Pager, Search, StatusBadge, Table } from "@/components/admin/ui";
import { formatDateTime, money } from "@/lib/format";
import { listOrders, listParams, PAGE_SIZE } from "@/lib/server/admin";
import { orderStatuses, statusLabels, type OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const params = await listParams(searchParams);
  const status = orderStatuses.includes(params.status as OrderStatus) ? params.status : "";
  const { q, page } = params;
  const { rows, total } = await listOrders(q, status, page);
  const tabs = [["", "All"], ...orderStatuses.map((s) => [s, statusLabels[s]])];
  return (
    <>
      <AdminHeader title="Orders" intro={`${total} ${total === 1 ? "order" : "orders"}`} />
      <Search q={q} label="Order number, name, email or phone" keep={{ status }} />
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([value, label]) => <Link key={value} href={`?${new URLSearchParams([...(value ? [["status", value]] : []), ...(q ? [["q", q]] : [])])}`} aria-current={value === status ? "true" : undefined} className="flex h-9 items-center rounded-full border border-pine/40 bg-white px-4 text-sm font-medium hover:bg-mint aria-[current=true]:bg-pine aria-[current=true]:text-white">{label}</Link>)}
      </nav>
      {rows.length ? (
        <Table label="Orders" head={["Order", "Customer", "Placed", "Total", "Payment", "Status"]}>
          {rows.map((o) => (
            <tr key={o.id} className="relative hover:bg-mint">
              <td><Link href={`/admin/orders/${o.number}`} className="whitespace-nowrap font-semibold underline-offset-4 after:absolute after:inset-0 hover:underline">{o.number}</Link></td>
              <td><span className="block font-medium">{o.name}</span>{o.city}, {o.phone}</td>
              <td className="whitespace-nowrap">{formatDateTime(o.created_at)}</td>
              <td className="tabular-nums">{money(o.total)}</td>
              <td className="whitespace-nowrap">{o.paid ? "Paid" : o.status === "cancelled" ? "None" : "Cash due"}</td>
              <td><StatusBadge status={o.status} /></td>
            </tr>
          ))}
        </Table>
      ) : <Nothing>{q || status ? "No orders match." : "No orders yet. They will appear here as soon as someone checks out."}</Nothing>}
      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, status }} />
    </>
  );
}
