import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminMotionProvider } from "@/components/admin/motion";
import { AdminNav } from "@/components/admin/nav";
import { Toast } from "@/components/cart-drawer";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | KG Pharma Admin" }, robots: { index: false, follow: false } };

// Nothing private may be sent before the permission check, so there is no instant shell here.
export const instant = false;

async function Dashboard({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return (
    <AdminMotionProvider>
      <div className="min-h-dvh bg-mist lg:flex">
        <AdminNav name={user.name || user.email} />
        <main id="main" className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
          {children}
        </main>
        <Toast className="" />
      </div>
    </AdminMotionProvider>
  );
}

/** Each page and action checks for an admin too; this only covers the frame. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div role="status" className="grid min-h-dvh place-items-center bg-mist p-6">
          <div className="flex items-center gap-3 rounded-2xl border border-pine/10 bg-white px-5 py-3.5 text-sm font-medium text-pine shadow-sm">
            <span className="size-4 animate-spin rounded-full border-2 border-leaf border-t-transparent" aria-hidden="true" />
            <span>Loading dashboard…</span>
          </div>
        </div>
      }
    >
      <Dashboard>{children}</Dashboard>
    </Suspense>
  );
}
