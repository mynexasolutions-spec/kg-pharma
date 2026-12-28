"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/actions/account";
import { helpLinks, mainLinks } from "@/lib/links";
import { closeMenu, syncSession, useStore } from "@/lib/store";
import type { Category } from "@/lib/types";
import { Drawer } from "./drawer";
import type { NavPromo } from "./header";
import { Icon } from "./icons";
import { ProductImage } from "./product-image";

const link = "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-mint";

const quickShop = [
  { name: "All Products", href: "/shop", badge: "All" },
  { name: "Trending Now", href: "/shop?tag=Trending+Now", badge: "Hot" },
  { name: "Staff Picks", href: "/shop?tag=Staff+Picks", badge: "Picks" },
  { name: "New Arrivals", href: "/shop?tag=New+Arrivals", badge: "New" },
];

export function MobileMenu({ categories, promo }: { categories: Category[]; promo?: NavPromo }) {
  const { menuOpen, user } = useStore();
  const router = useRouter();
  const [catsOpen, setCatsOpen] = useState(true);
  const pages = mainLinks.filter((l) => l.href !== "/shop");
  const groups = [
    {
      title: "Your account",
      links: [
        ...(user?.admin ? [{ name: "Admin Dashboard", href: "/admin", icon: "M4 5h6v6H4zm10 0h6v4h-6zm0 8h6v6h-6zM4 15h6v4H4z" }] : []),
        user
          ? { name: "My Account", href: "/account", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0" }
          : { name: "Sign In or Register", href: "/login", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0" },
        { name: "My Orders", href: "/account#orders", icon: "M5 7h14l-1.2 11a1.5 1.5 0 0 1-1.5 1.3H7.7A1.5 1.5 0 0 1 6.2 18L5 7Zm3.5 0V5.5a3.5 3.5 0 0 1 7 0V7" },
        { name: "Wishlist", href: "/wishlist", icon: "M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20Z" },
        { name: "Track Order", href: "/track-order", icon: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
      ],
    },
    {
      title: "Explore & Help",
      links: [...pages, ...helpLinks.filter((l) => !pages.some((p) => p.href === l.href))].map((l) => ({ ...l, icon: undefined as string | undefined })),
    },
  ];

  return (
    <Drawer open={menuOpen} onClose={closeMenu} title="Menu" side="left">
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-4 pb-6">
        {user && (
          <p className="mb-3 rounded-2xl bg-mist px-3.5 py-2.5 text-sm">
            Hello, <b>{user.name || user.email}</b>
          </p>
        )}

        {/* Expandable Visual Mega Categories */}
        <section className="py-2">
          <div className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5">
            <Link
              href="/shop"
              onClick={closeMenu}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-leaf underline-offset-4 hover:underline"
            >
              <span>Shop</span>
              <Icon name="arrow" className="size-3.5" />
            </Link>
            <button
              type="button"
              aria-expanded={catsOpen}
              aria-label="Toggle shop categories"
              onClick={() => setCatsOpen((v) => !v)}
              className="grid size-8 place-items-center rounded-full text-pine/75 transition hover:bg-mint"
            >
              <Icon
                name="chevron"
                className={`size-4 transition-transform duration-200 ${catsOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {catsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      href={`/shop/${c.slug}`}
                      onClick={closeMenu}
                      className="flex items-center gap-2.5 rounded-2xl border border-pine/8 bg-mist/70 p-2 transition-colors active:scale-[0.98] hover:bg-mint"
                    >
                      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-mint">
                        <ProductImage src={c.image} sizes="40px" className="size-[85%]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-bold text-pine">{c.name}</span>
                        <span className="block truncate font-serif text-[0.68rem] italic text-pine/65">{c.tagline}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 pb-2">
                  {quickShop.map((q) => (
                    <Link
                      key={q.href}
                      href={q.href}
                      onClick={closeMenu}
                      className="rounded-full border border-pine/15 bg-white px-3 py-1.5 text-xs font-semibold text-pine hover:bg-mint"
                    >
                      {q.name}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {groups.map((g) => (
          <section key={g.title} className="mt-2 border-t border-pine/10 py-3">
            <h3 className="px-2 pb-1.5 text-xs font-bold uppercase tracking-[0.12em] text-pine/65">
              {g.title}
            </h3>
            <ul>
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={closeMenu} className={link}>
                    <span className="flex items-center gap-2.5">
                      {l.icon && (
                        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-leaf" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={l.icon} />
                        </svg>
                      )}
                      <span>{l.name}</span>
                    </span>
                    <Icon name="arrow" className="size-3.5 text-pine/40" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {user && (
          <button
            type="button"
            onClick={async () => {
              closeMenu();
              await signOut();
              await syncSession();
              router.push("/");
            }}
            className="mt-2 flex w-full items-center justify-between rounded-xl border border-[#8c1d13]/15 bg-[#fdecea]/50 px-3 py-2.5 text-left text-sm font-semibold text-[#8c1d13] transition-colors hover:bg-[#fdecea]"
          >
            <span className="flex items-center gap-2.5">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M10 17l5-5-5-5m5 5H4" />
              </svg>
              <span>Sign Out</span>
            </span>
          </button>
        )}
      </nav>

      {/* Full-width bottom Special Offer bar */}
      {(promo?.bundlePercent || promo?.offerPercent) && (
        <div className="border-t border-pine/10 bg-white p-3.5">
          <Link
            href={promo.bundlePercent ? "/shop/bundles" : "/shop"}
            onClick={closeMenu}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-leaf/15 bg-linear-to-r from-mint via-[#f7fff9] to-cream p-3.5 transition-colors active:scale-[0.99]"
          >
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-leaf">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-amber" />
                Special Offer
              </span>
              <p className="mt-0.5 truncate text-sm font-bold text-pine">
                {promo.bundlePercent ? `Save up to ${promo.bundlePercent}% on bundles` : `Get ${promo.offerPercent}% off`}
              </p>
              {promo.offerCode && (
                <p className="mt-0.5 text-[0.7rem] text-pine/75">
                  Code: <span className="font-bold text-leaf">{promo.offerCode}</span>
                </p>
              )}
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pine text-white shadow-xs">
              <Icon name="arrow" className="size-4" />
            </span>
          </Link>
        </div>
      )}
    </Drawer>
  );
}
