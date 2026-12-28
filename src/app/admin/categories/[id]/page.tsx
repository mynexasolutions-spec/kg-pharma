import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/admin/category-form";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Category" };

const blank: Values = { active: true, position: 0 };

export default async function AdminCategoryEditPage({ params }: PageProps<"/admin/categories/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const record = isNew ? null : await getRecord(resources.categories, id);
  if (!isNew && !record) notFound();

  const values = record ?? blank;
  const active = values.active === true;

  return (
    <>
      <AdminHeader
        title={isNew ? "Add Category" : String(values.name)}
        intro={isNew ? "Create a new store category with tagline, image and sort position." : "Update category details, artwork and storefront visibility."}
        back={{ name: "Categories", href: "/admin/categories" }}
      >
        {!isNew && (
          <>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                active ? "bg-[#e3f9ec] text-pine" : "bg-[#f1f5f9] text-[#64748b]"
              }`}
            >
              <span className={`size-1.5 rounded-full ${active ? "bg-leaf" : "bg-[#94a3b8]"}`} aria-hidden="true" />
              {active ? "Visible" : "Hidden"}
            </span>
            {active && typeof values.slug === "string" && values.slug && (
              <Link
                href={`/shop/${values.slug}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
              >
                View in store ↗
              </Link>
            )}
          </>
        )}
      </AdminHeader>

      <CategoryForm key={JSON.stringify(record)} id={record?.id} values={values} />
    </>
  );
}
