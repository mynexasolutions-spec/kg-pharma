import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/nav";
import { Toast } from "@/components/cart-drawer";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | KG Pharma Admin" }, robots: { index: false, follow: false } };

// Nothing private may be sent before the permission check, so there is no instant shell here.
export const instant = false;

async function Dashboard({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="min-h-dvh bg-mist lg:flex">
      <AdminNav name={user.name || user.email} />
      <main id="main" className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      <Toast className="" />
    </div>
  );
}

/** Each page and action checks for an admin too; this only covers the frame. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p role="status" className="py-24 text-center">Loading…</p>}><Dashboard>{children}</Dashboard></Suspense>;
}
