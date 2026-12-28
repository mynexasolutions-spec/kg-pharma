import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordForm } from "@/components/admin/forms";
import { AdminFade } from "@/components/admin/motion";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { categoryOptions, getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Edit" };

const blank: Values = { active: true, position: 0, stock: 0, min_subtotal: 0 };

/** Where customers see this entry. */
const publicLink = (key: string, values: Values) =>
  key === "products" && values.active ? `/product/${values.slug}` : key === "categories" && values.active ? `/shop/${values.slug}` : null;

export default async function RecordPage({ params }: PageProps<"/admin/[resource]/[id]">) {
  await requireAdmin();
  const { resource: key, id } = await params;
  const resource = Object.hasOwn(resources, key) ? resources[key] : undefined;
  const isNew = id === "new";
  if (!resource || (isNew && resource.fixed)) notFound();
  const [record, categories] = await Promise.all([isNew ? null : getRecord(resource, id), key === "products" ? categoryOptions() : []]);
  if (!isNew && !record) notFound();
  const values = record ?? blank;
  const heading = resource.columns.find((c) => !c.as)!.name;
  const link = record && publicLink(key, record);

  return (
    <>
      <AdminHeader
        title={isNew ? `Add ${resource.one}` : String(values[heading])}
        back={{ name: resource.title, href: `/admin/${key}` }}
      >
        {link && (
          <Link
            href={link}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            View in store ↗
          </Link>
        )}
      </AdminHeader>
      {/* A new key after saving loads the stored values back into the form. */}
      <AdminFade delay={0.05}>
        <RecordForm key={JSON.stringify(record)} resource={key} id={record?.id} values={values} categories={categories} />
      </AdminFade>
    </>
  );
}
