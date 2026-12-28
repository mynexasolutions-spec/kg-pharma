import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaqForm } from "@/components/admin/faq-form";
import { AdminHeader } from "@/components/admin/ui";
import { resources, type Values } from "@/lib/admin-resources";
import { getRecord } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "FAQ" };

const blank: Values = { active: true, position: 0 };

export default async function AdminFaqEditPage({ params }: PageProps<"/admin/faqs/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const record = isNew ? null : await getRecord(resources.faqs, id);
  if (!isNew && !record) notFound();

  const values = record ?? blank;
  const active = values.active === true;

  return (
    <>
      <AdminHeader
        title={isNew ? "Add Question" : String(values.question)}
        intro={isNew ? "Add a frequently asked question and group it under a topic." : "Edit question text, topic grouping and FAQ visibility."}
        back={{ name: "FAQ", href: "/admin/faqs" }}
      >
        {!isNew && (
          <>
            {typeof values.topic === "string" && values.topic && (
              <span className="inline-flex rounded-full bg-mint px-3 py-1 text-xs font-semibold text-pine">
                {values.topic}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                active ? "bg-[#e3f9ec] text-pine" : "bg-[#f1f5f9] text-[#64748b]"
              }`}
            >
              <span className={`size-1.5 rounded-full ${active ? "bg-leaf" : "bg-[#94a3b8]"}`} aria-hidden="true" />
              {active ? "Visible" : "Hidden"}
            </span>
          </>
        )}
      </AdminHeader>

      <FaqForm key={JSON.stringify(record)} id={record?.id} values={values} />
    </>
  );
}
