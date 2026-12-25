import type { Metadata } from "next";
import Link from "next/link";
import { RoleButton } from "@/components/admin/row-actions";
import { AdminHeader, Nothing, Pager, Search, Table } from "@/components/admin/ui";
import { formatDate, money } from "@/lib/format";
import { listCustomers, listParams, PAGE_SIZE } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const me = await requireAdmin();
  const { q, page } = await listParams(searchParams);
  const { rows, total } = await listCustomers(q, page);
  return (
    <>
      <AdminHeader title="Customers" intro="Everyone with an account. Guest orders are only listed under Orders." />
      <Search q={q} label="Name, email or phone" />
      {rows.length ? (
        <Table label="Customers" head={["Name", "Contact", "Joined", "Orders", "Spent", "Role"]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="font-semibold">{c.name || "No name"}</td>
              <td><span className="block">{c.email}</span>{[c.phone, c.city].filter(Boolean).join(", ")}</td>
              <td className="whitespace-nowrap">{formatDate(c.created_at)}</td>
              <td>{c.orders ? <Link href={`/admin/orders?q=${encodeURIComponent(c.email)}`} className="underline underline-offset-4">{c.orders}</Link> : 0}</td>
              <td className="tabular-nums">{money(c.spent)}</td>
              <td className="whitespace-nowrap">{c.id === me.id ? <b>Admin (you)</b> : <RoleButton id={c.id} name={c.name || c.email} admin={c.role === "admin"} />}</td>
            </tr>
          ))}
        </Table>
      ) : <Nothing>No customers match.</Nothing>}
      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q }} />
    </>
  );
}
