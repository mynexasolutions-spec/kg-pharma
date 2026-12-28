import { Suspense, type CSSProperties, type ReactNode } from "react";
import { getCategories, getProducts, getSettings } from "@/lib/server/queries";
import { CartDrawer, Toast } from "./cart-drawer";
import { FloatingContact } from "./floating-contact";
import { Footer } from "./footer";
import { Header } from "./header";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MobileMenu } from "./mobile-menu";
import { SmoothScroll } from "./smooth-scroll";
import { StoreLoader } from "./store-loader";

/** Everything around a storefront page. */
export async function StoreShell({ children }: { children: ReactNode }) {
  const [categories, settings, products] = await Promise.all([getCategories(), getSettings(), getProducts()]);
  const featured = [
    ...products.filter((p) => p.flash && p.stock > 0),
    ...products.filter((p) => !p.flash && p.stock > 0),
  ]
    .slice(0, 3)
    .map(({ id, slug, name, price, was, image, category }) => ({ id, slug, name, price, was, image, categoryName: category.name }));
  const promo = {
    bundlePercent: settings.bundle_percent,
    offerPercent: settings.offer_percent,
    offerCode: settings.offer_code,
  };
  const announcementSpeed =
    typeof settings.announcement_speed === "number" && settings.announcement_speed >= 10 && settings.announcement_speed <= 90
      ? settings.announcement_speed
      : 42;
  return (
    <SmoothScroll>
      <a href="#main" className="sr-only z-50 rounded-full bg-pine px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <div id="top" className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-5 sm:pt-5">
        {settings.announcement && (
          <div
            role="status"
            style={{ "--marquee-duration": `${announcementSpeed}s` } as CSSProperties}
            className="marquee-wrap relative mb-2.5 overflow-hidden rounded-2xl border border-leaf/20 bg-linear-to-r from-mint via-[#f7fff9] to-cream py-2 shadow-[0_6px_20px_-14px_rgba(2,79,58,0.28)] sm:rounded-full sm:py-2.5"
          >
            <span
              aria-hidden="true"
              className="announcement-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent"
            />
            <p className="sr-only">{settings.announcement}</p>
            <div
              aria-hidden="true"
              className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
            >
              <div className="marquee-rtl flex w-max items-center">
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-center">
                    {[0, 1, 2, 3, 4, 5].map((copy) => (
                      <span key={copy} className="flex shrink-0 items-center gap-3 pr-8 text-xs font-semibold tracking-tight text-pine-deep sm:gap-3.5 sm:pr-10 sm:text-sm">
                        <span className="relative flex size-2 shrink-0">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber opacity-75" />
                          <span className="relative inline-flex size-2 rounded-full bg-leaf" />
                        </span>
                        <span className="whitespace-nowrap">{settings.announcement}</span>
                        <span className="text-amber" aria-hidden="true">✦</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        <Header categories={categories} featured={featured} promo={promo} />
        <main id="main">{children}</main>
      </div>
      <div className="max-md:pb-16">
        <Footer categories={categories} settings={settings} />
      </div>
      <FloatingContact settings={settings} />
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
      <MobileMenu categories={categories} promo={promo} />
      <CartDrawer />
      <Toast />
      <Suspense fallback={null}>
        <StoreLoader />
      </Suspense>
    </SmoothScroll>
  );
}
