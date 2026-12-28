import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromoForm } from "@/components/admin/promo-form";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Promo Code" };

const blank: Values = { active: true, first_order_only: false, min_subtotal: 0 };

export default async function AdminPromoEditPage({ params }: PageProps<"/admin/promos/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const record = isNew ? null : await getRecord(resources.promos, id);
  if (!isNew && !record) notFound();

  const values = record ?? blank;
  const active = values.active === true;

  return (
    <>
      <AdminHeader
        title={isNew ? "Add Promo Code" : String(values.code)}
        intro={isNew ? "Create a discount code with minimum order, usage limit and expiry." : "Update discount rules, usage cap and active status."}
        back={{ name: "Promo Codes", href: "/admin/promos" }}
      >
        {!isNew && (
          <>
            <span className="inline-flex rounded-full bg-[#e3f9ec] px-3 py-1 text-xs font-bold tabular-nums text-pine">
              {String(values.percent)}% OFF
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                active ? "bg-[#e3f9ec] text-pine" : "bg-[#f1f5f9] text-[#64748b]"
              }`}
            >
              <span className={`size-1.5 rounded-full ${active ? "bg-leaf" : "bg-[#94a3b8]"}`} aria-hidden="true" />
              {active ? "Active" : "Inactive"}
            </span>
          </>
        )}
      </AdminHeader>

      <PromoForm key={JSON.stringify(record)} id={record?.id} values={values} />
    </>
  );
}
