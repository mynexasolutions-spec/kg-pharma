import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { categoryOptions, getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Product" };

const blank: Values = { active: true, flash: false, position: 0, stock: 0 };

export default async function AdminProductEditPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const [record, categories] = await Promise.all([
    isNew ? null : getRecord(resources.products, id),
    categoryOptions(),
  ]);
  if (!isNew && !record) notFound();

  const values = record ?? blank;
  const active = values.active === true;
  const stock = Number(values.stock ?? 0);
  const flash = values.flash === true;

  return (
    <>
      <AdminHeader
        title={isNew ? "Add Product" : String(values.name)}
        intro={isNew ? "Create a new catalog product with pricing, photos, stock and usage details." : "Update product pricing, stock, media and storefront visibility."}
        back={{ name: "Products", href: "/admin/products" }}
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
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                stock === 0 ? "bg-[#fdecea] text-[#8c1d13]" : stock <= 10 ? "bg-[#fff4de] text-[#854d0e]" : "bg-mist text-pine"
              }`}
            >
              {stock === 0 ? "Sold out" : `${stock} in stock`}
            </span>
            {flash && (
              <span className="inline-flex rounded-full bg-cream px-3 py-1 text-xs font-semibold text-[#854d0e]">
                Flash sale
              </span>
            )}
            {active && typeof values.slug === "string" && values.slug && (
              <Link
                href={`/product/${values.slug}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
              >
                View in store ↗
              </Link>
            )}
          </>
        )}
      </AdminHeader>

      <ProductForm key={JSON.stringify(record)} id={record?.id} values={values} categories={categories} />
    </>
  );
}
