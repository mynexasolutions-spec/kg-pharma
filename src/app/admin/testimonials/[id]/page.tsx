import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Home Page Review" };

const blank: Values = { active: true, position: 0 };

export default async function AdminTestimonialEditPage({ params }: PageProps<"/admin/testimonials/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const record = isNew ? null : await getRecord(resources.testimonials, id);
  if (!isNew && !record) notFound();

  const values = record ?? blank;
  const active = values.active === true;

  return (
    <>
      <AdminHeader
        title={isNew ? "Add Home Page Review" : String(values.name)}
        intro={isNew ? "Add a customer quote for the home page reviews section." : "Update customer quote, subtitle and visibility."}
        back={{ name: "Home Page Reviews", href: "/admin/testimonials" }}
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

      <TestimonialForm key={JSON.stringify(record)} id={record?.id} values={values} />
    </>
  );
}
