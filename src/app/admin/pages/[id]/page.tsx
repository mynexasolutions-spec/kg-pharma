import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageForm } from "@/components/admin/page-form";
import { AdminHeader } from "@/components/admin/ui";
import { getAdminPage } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Edit Page" };

export default async function AdminPageEditPage({ params }: PageProps<"/admin/pages/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const page = await getAdminPage(id);
  if (!page) notFound();

  return (
    <>
      <AdminHeader
        title={page.title}
        intro={`Editing storefront content for /${page.slug}`}
        back={{ name: "Pages", href: "/admin/pages" }}
      >
        <Link
          href={`/${page.slug}`}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:w-auto sm:text-sm"
        >
          View in store ↗
        </Link>
      </AdminHeader>

      <PageForm key={JSON.stringify(page)} id={page.id} slug={page.slug} values={page} />
    </>
  );
}
