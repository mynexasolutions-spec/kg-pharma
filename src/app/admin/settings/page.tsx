import type { Metadata } from "next";
import Link from "next/link";
import { AdminFade } from "@/components/admin/motion";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { AdminHeader } from "@/components/admin/ui";
import { getAllSettings } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Home and Settings" };

export default async function SettingsPage() {
  const values = await getAllSettings();
  return (
    <>
      <AdminHeader
        title="Home and Settings"
        intro="Contact details, delivery options, and everything displayed on the home page."
      >
        <Link
          href="/"
          target="_blank"
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:w-auto sm:text-sm"
        >
          View Store ↗
        </Link>
      </AdminHeader>
      <AdminFade delay={0.04}>
        <SettingsEditor key={JSON.stringify(values)} values={values} />
      </AdminFade>
    </>
  );
}
