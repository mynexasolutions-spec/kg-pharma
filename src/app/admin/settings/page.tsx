import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/forms";
import { AdminHeader } from "@/components/admin/ui";
import { getAllSettings } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Home and Settings" };

export default async function SettingsPage() {
  const values = await getAllSettings();
  return (
    <>
      <AdminHeader title="Home and Settings" intro="Contact details, delivery and everything on the home page." />
      <SettingsForm key={JSON.stringify(values)} values={values} />
    </>
  );
}
