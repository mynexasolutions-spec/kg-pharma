import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrandForm } from "@/components/admin/brand-form";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Brand" };

const blank: Values = { active: true, position: 0 };

export default async function AdminBrandEditPage({ params }: PageProps<"/admin/brands/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const record = isNew ? null : await getRecord(resources.brands, id);
  if (!isNew && !record) notFound();

  const values = record ?? blank;
  const active = values.active === true;

  return (
    <>
      <AdminHeader
        title={isNew ? "Add Brand" : String(values.name)}
        intro={isNew ? "Add a partner brand logo to the home page showcase." : "Update brand name, logo and marquee visibility."}
        back={{ name: "Brands", href: "/admin/brands" }}
      >
        {!isNew && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              active ? "bg-[#e3f9ec] text-pine" : "bg-[#f1f5f9] text-[#64748b]"
            }`}
          >
            <span className={`size-1.5 rounded-full ${active ? "bg-leaf" : "bg-[#94a3b8]"}`} aria-hidden="true" />
            {active ? "Visible" : "Hidden"}
          </span>
        )}
      </AdminHeader>

      <BrandForm key={JSON.stringify(record)} id={record?.id} values={values} />
    </>
  );
}
