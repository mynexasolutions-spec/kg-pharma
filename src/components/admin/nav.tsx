"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/lib/actions/account";
import { syncSession } from "@/lib/store";
import { ADMIN_EASE } from "./motion";

const iconPaths = {
  overview: "M4 5h6v6H4zm10 0h6v4h-6zm0 8h6v6h-6zM4 15h6v4H4z",
  orders: "M5 7h14l-1.2 11a1.5 1.5 0 0 1-1.5 1.3H7.7A1.5 1.5 0 0 1 6.2 18L5 7Zm3.5 0V5.5a3.5 3.5 0 0 1 7 0V7",
  products: "M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9M12 12 4 7.5",
  categories: "M4 5h7v6H4zm9 0h7v6h-7zM4 13h7v6H4zm9 0h7v6h-7z",
  promos: "M4 12.2V5.5A1.5 1.5 0 0 1 5.5 4h6.7l7.3 7.3a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0L4 12.2Zm4.5-3.7h.01",
  customers: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8 8v-1.5a3 3 0 0 0-2-2.83m-1-8.84a3.5 3.5 0 0 1 0 6.34",
  mywork: "M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Zm-7.5 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  reviews: "m12 3.5 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8L12 3.5Z",
  messages: "M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-4.5 3v-3H5.5A1.5 1.5 0 0 1 4 15.5v-9Z",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-2.1a1.6 1.6 0 0 0 .3 1.7l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.7-.3 1.6 1.6 0 0 0-1 1.5V19a2 2 0 0 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.7.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.7 1.6 1.6 0 0 0-1.5-1H5a2 2 0 0 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.7.3h.1a1.6 1.6 0 0 0 1-1.5V5a2 2 0 0 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.7-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.7v.1a1.6 1.6 0 0 0 1.5 1H19a2 2 0 0 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z",
  brands: "M6 20V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14M4 20h16M9 8h1m4 0h1M9 12h1m4 0h1M10 20v-4h4v4",
  testimonials: "M7 17H4v-5a4 4 0 0 1 4-4h1m11 9h-3v-5a4 4 0 0 1 4-4h-1",
  faqs: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.3-11a2.4 2.4 0 0 1 4.6.8c0 1.6-2.3 2-2.3 3.2m0 3h.01",
  pages: "M7 4h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm7 0v4h4M9 12h6M9 16h4",
  announcement: "M3 11v2a2 2 0 0 0 2 2h1.5l2.2 4.5a1 1 0 0 0 .9.5h1.1a1 1 0 0 0 .9-1.4L10.3 15H13l6.4 3.4A1 1 0 0 0 21 17.5v-11a1 1 0 0 0-1.6-.9L13 9H5a2 2 0 0 0-2 2Z",
  store: "M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9Zm-1 0 1.5-5h15L21 10",
  logout: "M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M10 17l5-5-5-5m5 5H4",
  menu: "M4 7h16M4 12h16M4 17h11",
  close: "M6 6l12 12M18 6 6 18",
} as const;

type IconName = keyof typeof iconPaths;

function NavIcon({ name, className = "size-4 shrink-0" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={iconPaths[name]} />
    </svg>
  );
}

const groups: { title: string; links: readonly { title: string; href: string; icon: IconName }[] }[] = [
  {
    title: "Store",
    links: [
      { title: "Overview", href: "/admin", icon: "overview" },
      { title: "Orders", href: "/admin/orders", icon: "orders" },
      { title: "Products", href: "/admin/products", icon: "products" },
      { title: "Categories", href: "/admin/categories", icon: "categories" },
      { title: "Promo Codes", href: "/admin/promos", icon: "promos" },
    ],
  },
  {
    title: "People",
    links: [
      { title: "My Work", href: "/admin/my-work", icon: "mywork" },
      { title: "Customers", href: "/admin/customers", icon: "customers" },
      { title: "Product Reviews", href: "/admin/reviews", icon: "reviews" },
      { title: "Messages", href: "/admin/messages", icon: "messages" },
    ],
  },
  {
    title: "Content",
    links: [
      { title: "Announcement", href: "/admin/announcement", icon: "announcement" },
      { title: "Home and Settings", href: "/admin/settings", icon: "settings" },
      { title: "Brands", href: "/admin/brands", icon: "brands" },
      { title: "Home Page Reviews", href: "/admin/testimonials", icon: "testimonials" },
      { title: "FAQ", href: "/admin/faqs", icon: "faqs" },
      { title: "Pages", href: "/admin/pages", icon: "pages" },
    ],
  },
];

const allLinks = groups.flatMap((g) => g.links);

function initialsOf(name: string) {
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  if (!parts.length) return "A";
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export function AdminNav({ name }: { name: string }) {
  const path = usePathname();
  const router = useRouter();
  const mobileRowRef = useRef<HTMLDivElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isCurrent = (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));
  const activeItem = allLinks.find((l) => isCurrent(l.href));

  useEffect(() => {
    const row = mobileRowRef.current;
    const here = row?.querySelector<HTMLElement>("[aria-current=page]");
    if (row && here) {
      row.scrollTo({ left: here.offsetLeft - (row.clientWidth - here.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [path]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const leave = async () => {
    setDrawerOpen(false);
    await signOut();
    await syncSession();
    router.push("/login");
  };

  const renderLinks = (onNavigate?: () => void, layoutPrefix = "desktop") => (
    <>
      {groups.map((g) => (
        <div key={g.title} className="mb-5 last:mb-0">
          <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/55">{g.title}</p>
          <ul className="space-y-0.5">
            {g.links.map((item) => {
              const active = isCurrent(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition-colors ${
                      active ? "text-pine-deep font-semibold" : "text-white/85 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`admin-nav-pill-${layoutPrefix}`}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <NavIcon name={item.icon} className="relative z-10 size-4 shrink-0" />
                    <span className="relative z-10 truncate">{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );

  return (
    <>
      {/* Mobile & Tablet Top Header + Quick Pill Bar */}
      <header className="on-pine sticky top-0 z-30 bg-gradient-to-r from-pine-deep via-pine to-pine-deep text-white shadow-sm lg:hidden">
        <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              aria-expanded={drawerOpen}
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
            >
              <NavIcon name="menu" className="size-5" />
            </button>
            <Link href="/admin" className="flex min-w-0 items-center gap-2">
              <svg viewBox="0 0 40 24" className="h-4.5 w-auto shrink-0" aria-hidden="true">
                <path d="M8 3h6a4 4 0 0 1 3.700 5.5l-4 10A4 4 0 0 1 10 21H5a4 4 0 0 1-3.700-5.5l3-10A4 4 0 0 1 8 3Z" fill="currentColor" />
                <path d="M32 3h-6a4 4 0 0 0-3.700 5.5l4 10A4 4 0 0 0 30 21h5a4 4 0 0 0 3.700-5.5l-3-10A4 4 0 0 0 32 3Z" fill="#2fd191" />
              </svg>
              <span className="truncate text-base font-bold tracking-tight">KG Pharma</span>
            </Link>
            {activeItem && (
              <span className="hidden rounded-full bg-white/12 px-2.5 py-0.5 text-xs font-medium text-white/90 min-[420px]:inline-block">
                {activeItem.title}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <NavIcon name="store" className="size-3.5" />
              <span>Store</span>
            </Link>
          </div>
        </div>

        <nav ref={mobileRowRef} aria-label="Quick navigation" className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2 sm:px-5">
          {allLinks.map((item) => {
            const active = isCurrent(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-all ${
                  active ? "bg-white text-pine-deep shadow-sm" : "bg-white/10 text-white/90 hover:bg-white/18"
                }`}
              >
                <NavIcon name={item.icon} className="size-3.5" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-pine-deep/60 backdrop-blur-xs"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: ADMIN_EASE }}
              aria-label="Admin navigation menu"
              className="on-pine fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-gradient-to-b from-pine-deep via-pine to-pine-deep text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/12 px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-white/15 text-xs font-bold text-[#2fd191]">
                    {initialsOf(name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">KG Pharma Admin</p>
                    <p className="truncate text-xs text-white/75">{name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="grid size-9 place-items-center rounded-xl bg-white/10 text-white hover:bg-white/20"
                >
                  <NavIcon name="close" className="size-4" />
                </button>
              </div>
              <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
                {renderLinks(() => setDrawerOpen(false), "mobile")}
              </nav>
              <div className="space-y-1 border-t border-white/15 p-3">
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-white/90 hover:bg-white/10"
                >
                  <NavIcon name="store" />
                  <span>View Store</span>
                </Link>
                <button
                  type="button"
                  onClick={leave}
                  className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-white/90 hover:bg-white/10"
                >
                  <NavIcon name="logout" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sticky Sidebar */}
      <aside className="on-pine hidden bg-gradient-to-b from-pine-deep via-pine to-pine-deep text-white shadow-[4px_0_24px_-12px_rgb(1_60_44/0.45)] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col xl:w-64">
        <div className="border-b border-white/12 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <svg viewBox="0 0 40 24" className="h-5 w-auto shrink-0" aria-hidden="true">
              <path d="M8 3h6a4 4 0 0 1 3.700 5.5l-4 10A4 4 0 0 1 10 21H5a4 4 0 0 1-3.700-5.5l3-10A4 4 0 0 1 8 3Z" fill="currentColor" />
              <path d="M32 3h-6a4 4 0 0 0-3.700 5.5l4 10A4 4 0 0 0 30 21h5a4 4 0 0 0 3.700-5.5l-3-10A4 4 0 0 0 32 3Z" fill="#2fd191" />
            </svg>
            <span className="text-lg font-bold tracking-tight">KG Pharma</span>
            <span className="rounded-md bg-white/14 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2fd191]">
              Admin
            </span>
          </Link>
          <div className="mt-3.5 flex items-center gap-2.5 rounded-xl bg-white/8 px-2.5 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#2fd191]/20 text-xs font-bold text-[#2fd191]">
              {initialsOf(name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{name}</p>
              <p className="text-[11px] text-white/65">Administrator</p>
            </div>
          </div>
        </div>

        <nav aria-label="Dashboard" className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
          {renderLinks(undefined, "desktop")}
        </nav>

        <div className="space-y-1 border-t border-white/15 p-3">
          <Link href="/" target="_blank" className="flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white">
            <NavIcon name="store" />
            <span>View Store</span>
          </Link>
          <button type="button" onClick={leave} className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white">
            <NavIcon name="logout" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
