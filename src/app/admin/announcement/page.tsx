import type { Metadata } from "next";
import Link from "next/link";
import { AnnouncementForm } from "@/components/admin/announcement-form";
import { AdminHeader } from "@/components/admin/ui";
import { getAllSettings } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Announcement" };

export default async function AdminAnnouncementPage() {
  const values = await getAllSettings();
  const text = typeof values.announcement === "string" ? values.announcement : "";
  const speed = typeof values.announcement_speed === "number" ? values.announcement_speed : null;

  return (
    <>
      <AdminHeader
        title="Announcement"
        intro="Manage the scrolling storefront announcement banner and adjust its right-to-left speed."
      >
        <Link
          href="/"
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:w-auto sm:text-sm"
        >
          View Store ↗
        </Link>
      </AdminHeader>

      <AnnouncementForm key={`${text}-${speed ?? ""}`} initialText={text} initialSpeed={speed} />
    </>
  );
}
