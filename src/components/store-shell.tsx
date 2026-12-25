import type { ReactNode } from "react";
import { getCategories, getSettings } from "@/lib/server/queries";
import { CartDrawer, Toast } from "./cart-drawer";
import { FloatingContact } from "./floating-contact";
import { Footer } from "./footer";
import { Header } from "./header";
import { MobileMenu } from "./mobile-menu";

/** Everything around a storefront page. */
export async function StoreShell({ children }: { children: ReactNode }) {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-pine px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <div className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-5 sm:pt-5">
        {settings.announcement && <p className="mb-2 rounded-xl bg-mint px-4 py-2.5 text-center text-sm font-semibold"><span aria-hidden="true">🎉 </span>{settings.announcement}</p>}
        <Header categories={categories} />
        <main id="main">{children}</main>
        <Footer categories={categories} settings={settings} />
      </div>
      <FloatingContact settings={settings} />
      <MobileMenu categories={categories} />
      <CartDrawer />
      <Toast />
    </>
  );
}
