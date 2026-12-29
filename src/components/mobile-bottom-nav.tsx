"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

type TabId = "home" | "shop" | "my-work" | "wishlist" | "account";

function TabIcon({ id, active }: { id: TabId; active: boolean }) {
  const strokeWidth = active ? 2.1 : 1.75;
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" className="size-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-4.75v-6.25h-5.5v6.25H4.5A1.5 1.5 0 0 1 3 20v-9.5Z" />
        </svg>
      );
    case "shop":
      return (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 9.5h15l-1.3 9.2a1.5 1.5 0 0 1-1.5 1.3H7.3a1.5 1.5 0 0 1-1.5-1.3L4.5 9.5Z" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.16 : 0} />
          <path d="M8.5 9.5V7a3.5 3.5 0 0 1 7 0v2.5M4.5 9.5h15l-1.3 9.2a1.5 1.5 0 0 1-1.5 1.3H7.3a1.5 1.5 0 0 1-1.5-1.3L4.5 9.5Z" />
        </svg>
      );
    case "my-work":
      return (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.16 : 0} />
          <path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9" />
        </svg>
      );
    case "wishlist":
      return (
        <svg viewBox="0 0 24 24" className="size-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20.2s-7.8-4.7-7.8-10.3A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7.8 2.9c0 5.6-7.8 10.3-7.8 10.3Z" />
        </svg>
      );
    case "account":
      return (
        <svg viewBox="0 0 24 24" className="size-5" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.16 : 0} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3.75" />
          <path d="M4.75 20a7.25 7.25 0 0 1 14.5 0" />
        </svg>
      );
  }
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { wishlist, user, cartOpen, menuOpen } = useStore();

  if (cartOpen || menuOpen) return null;

  const isShop = pathname === "/shop" || pathname.startsWith("/shop/") || pathname.startsWith("/product/");
  const isAccount =
    pathname === "/account" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/track-order" ||
    pathname.startsWith("/order");

  const tabs: { id: TabId; label: string; href: string; active: boolean; badge?: number }[] = [
    { id: "home", label: "Home", href: "/", active: pathname === "/" },
    { id: "shop", label: "Shop", href: "/shop", active: isShop },
    { id: "my-work", label: "MY WORK", href: "/my-work", active: pathname === "/my-work" },
    { id: "wishlist", label: "Wishlist", href: "/wishlist", active: pathname === "/wishlist", badge: wishlist.length },
    { id: "account", label: "Account", href: user ? "/account" : "/login", active: isAccount },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-pine/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-14px_rgba(1,60,44,0.22)] backdrop-blur-lg md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5 items-center gap-1 px-1.5">
        {tabs.map((tab) => (
          <li key={tab.id} className="h-full py-1.5">
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors active:scale-95 ${
                tab.active ? "text-pine-deep" : "text-pine/60 hover:text-pine"
              }`}
            >
              {tab.active && (
                <motion.span
                  layoutId="mobile-bottom-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="absolute inset-0 rounded-2xl bg-mint ring-1 ring-leaf/15"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <motion.span
                  animate={{ scale: tab.active ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  className={tab.active ? "text-leaf" : undefined}
                >
                  <TabIcon id={tab.id} active={tab.active} />
                </motion.span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-[10px] font-bold leading-none text-pine-deep ring-2 ring-white">
                    {tab.badge > 99 ? "99+" : tab.badge}
                  </span>
                )}
              </span>
              <span className={`relative z-10 text-[11px] leading-none ${tab.active ? "font-bold text-pine-deep" : "font-medium"}`}>
                {tab.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
