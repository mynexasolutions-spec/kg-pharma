"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { signOut } from "@/lib/actions/account";
import { money } from "@/lib/format";
import { mainLinks } from "@/lib/links";
import { addToCart, cartCount, openCart, openMenu, syncSession, useStore } from "@/lib/store";
import type { Category, Product } from "@/lib/types";
import { Icon, Logo } from "./icons";
import { ProductImage } from "./product-image";

export type NavFeatured = {
  id: string;
  slug: string;
  name: string;
  price: number;
  was: number | null;
  image: string | null;
  categoryName: string;
};

export type NavPromo = {
  bundlePercent: number | null;
  offerPercent: number | null;
  offerCode: string;
};

/** Closes a popover on outside click, Escape, or when focus leaves it. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, close]);
  return ref;
}

const menuIconPaths = {
  admin: "M4 5h6v6H4zm10 0h6v4h-6zm0 8h6v6h-6zM4 15h6v4H4z",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0",
  orders: "M5 7h14l-1.2 11a1.5 1.5 0 0 1-1.5 1.3H7.7A1.5 1.5 0 0 1 6.2 18L5 7Zm3.5 0V5.5a3.5 3.5 0 0 1 7 0V7",
  track: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  signout: "M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M10 17l5-5-5-5m5 5H4",
} as const;

type MenuIconName = keyof typeof menuIconPaths;

type MenuItem = {
  name: string;
  note?: string;
  icon: MenuIconName;
  tone?: "accent" | "danger";
} & ({ href: string } | { onSelect: () => void });

function Menu({
  label,
  buttonClass,
  children,
  header,
  items,
  align = "left-0",
}: {
  label: string;
  buttonClass: string;
  children: ReactNode;
  header?: { name: string; email: string; admin: boolean };
  items: MenuItem[];
  align?: "left-0" | "right-0";
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const hoveredAt = useRef(0);
  const [close] = useState(() => () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(false);
  });
  const ref = useDismiss(open, close);

  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  const openMenuHover = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (!open) hoveredAt.current = performance.now();
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      closeTimer.current = null;
    }, 160);
  };

  const toggleClick = () => {
    if (open && performance.now() - hoveredAt.current < 300) return;
    if (open) close();
    else openMenuHover();
  };

  return (
    <div ref={ref} onMouseEnter={openMenuHover} onMouseLeave={scheduleClose} className="relative">
      <button type="button" aria-expanded={open} aria-label={label} onClick={toggleClick} className={buttonClass}>
        {children}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={close}
              aria-hidden="true"
              className="fixed inset-0 z-30 bg-pine-deep/30 backdrop-blur-[1px] sm:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className={`z-40 max-sm:fixed max-sm:inset-x-3 max-sm:top-16 sm:absolute sm:top-full sm:pt-2 ${
                align === "right-0" ? "sm:right-0 sm:left-auto" : "sm:left-0 sm:right-auto"
              }`}
            >
              <div className="max-h-[calc(100dvh-5.5rem)] w-full overflow-y-auto rounded-2xl border border-pine/10 bg-white p-2 text-pine shadow-[0_20px_50px_-15px_rgba(1,60,44,0.35)] ring-1 ring-pine/10 [--focus:var(--color-leaf)] sm:w-72">
                {header && (
                  <div className="mb-1.5 flex items-center gap-2.5 rounded-xl bg-mist/90 px-3 py-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pine text-xs font-bold text-white">
                      {(header.name || header.email).charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-pine-deep">{header.name || "Account"}</p>
                        {header.admin && (
                          <span className="shrink-0 rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-leaf ring-1 ring-leaf/20">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-pine/65">{header.email}</p>
                    </div>
                  </div>
                )}

                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const isDanger = item.tone === "danger";
                    const isAccent = item.tone === "accent";
                    const rowClass = `group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors sm:py-2 ${
                      isDanger
                        ? "mt-1 border-t border-pine/10 pt-2.5 text-[#8c1d13] hover:bg-[#fdecea]"
                        : isAccent
                          ? "bg-mint/70 text-pine-deep hover:bg-mint"
                          : "hover:bg-mist"
                    }`;
                    const iconBoxClass = `grid size-8 shrink-0 place-items-center rounded-lg transition-colors ${
                      isDanger
                        ? "bg-[#fdecea] text-[#8c1d13]"
                        : isAccent
                          ? "bg-pine text-white"
                          : "bg-mist text-pine group-hover:bg-mint group-hover:text-leaf"
                    }`;
                    const content = (
                      <>
                        <span className={iconBoxClass} aria-hidden="true">
                          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d={menuIconPaths[item.icon]} />
                          </svg>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{item.name}</span>
                          {item.note && (
                            <span className={`block truncate text-xs ${isDanger ? "text-[#8c1d13]/75" : "text-pine/60"}`}>
                              {item.note}
                            </span>
                          )}
                        </span>
                        {!isDanger && (
                          <Icon name="arrow" className="size-3.5 shrink-0 text-pine/30 transition-transform group-hover:translate-x-0.5 group-hover:text-pine" />
                        )}
                      </>
                    );

                    return (
                      <li key={item.name}>
                        {"href" in item ? (
                          <Link href={item.href} onClick={close} className={rowClass}>
                            {content}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              item.onSelect();
                              close();
                            }}
                            className={rowClass}
                          >
                            {content}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

const shopQuickLinks = [
  { name: "All Products", note: "Browse the full range", href: "/shop", dot: "bg-pine" },
  { name: "Trending Now", note: "Popular right now", href: "/shop?tag=Trending+Now", dot: "bg-amber" },
  { name: "Staff Picks", note: "Chosen by our team", href: "/shop?tag=Staff+Picks", dot: "bg-leaf" },
  { name: "New Arrivals", note: "Freshly stocked", href: "/shop?tag=New+Arrivals", dot: "bg-leaf/60" },
];

function MegaShopMenu({
  categories,
  featured,
  promo,
  inShop,
  open,
  onOpen,
  onScheduleClose,
  onCloseImmediate,
  onToggleClick,
  linkClass,
}: {
  categories: Category[];
  featured: NavFeatured[];
  promo?: NavPromo;
  inShop: boolean;
  open: boolean;
  onOpen: () => void;
  onScheduleClose: () => void;
  onCloseImmediate: () => void;
  onToggleClick: () => void;
  linkClass: string;
}) {
  return (
    <div onMouseEnter={onOpen} onMouseLeave={onScheduleClose} className="flex items-center">
      <div className="flex h-11 items-center rounded-full transition-colors hover:bg-white/15">
        <Link
          href="/shop"
          onClick={onCloseImmediate}
          aria-current={inShop ? "page" : undefined}
          className={`${linkClass} rounded-r-none pr-1.5 hover:bg-transparent xl:pr-2`}
        >
          Shop
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="desktop-mega-menu"
          aria-label="Toggle shop mega menu"
          onClick={onToggleClick}
          className="grid h-11 w-7 place-items-center rounded-r-full pr-1.5 text-white/90 transition-colors hover:text-white xl:w-8"
        >
          <Icon
            name="chevron"
            width={16}
            height={16}
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="desktop-mega-menu"
            onMouseEnter={onOpen}
            onMouseLeave={onScheduleClose}
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-[calc(100%-8px)] z-50 mx-auto max-w-[1360px] px-3 pt-4 sm:px-5"
          >
            <div className="overflow-hidden rounded-[1.75rem] border border-pine/10 bg-white text-pine shadow-[0_28px_70px_-20px_rgba(1,60,44,0.45)] ring-1 ring-pine/10 [--focus:var(--color-leaf)]">
              <div className="grid gap-6 p-5 md:grid-cols-[220px_1fr] lg:grid-cols-[220px_1fr_260px] lg:p-6">
                {/* Left: Quick Collections */}
                <div className="flex flex-col border-b border-pine/10 pb-5 md:border-b-0 md:border-r md:pb-0 md:pr-5">
                  <p className="px-2.5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-leaf">
                    Discover
                  </p>
                  <ul className="mt-2.5 space-y-0.5">
                    {shopQuickLinks.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onCloseImmediate}
                          className={`group flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-mint ${
                            inShop && item.href === "/shop" ? "bg-mint/70" : ""
                          }`}
                        >
                          <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${item.dot}`} />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold leading-tight text-pine group-hover:text-leaf">
                              {item.name}
                            </span>
                            <span className="block text-[0.7rem] text-pine/60">{item.note}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Center: Visual Categories Grid */}
                <div>
                  <div className="mb-3 flex items-center justify-between px-1">
                    <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-leaf">
                      Shop by Category
                    </p>
                    <Link
                      href="/shop"
                      onClick={onCloseImmediate}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-pine/75 hover:text-pine"
                    >
                      All {categories.length} <Icon name="arrow" width={14} height={14} />
                    </Link>
                  </div>
                  <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
                    {categories.map((c) => (
                      <li key={c.id}>
                        <Link
                          href={`/shop/${c.slug}`}
                          onClick={onCloseImmediate}
                          className="group flex items-center gap-3 rounded-2xl border border-transparent p-2 transition-all duration-200 hover:border-pine/10 hover:bg-mist"
                        >
                          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-mint ring-1 ring-pine/5">
                            <ProductImage
                              src={c.image}
                              sizes="48px"
                              className="size-[85%] transition-transform duration-300 group-hover:scale-110"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-pine group-hover:text-leaf">
                              {c.name}
                            </span>
                            <span className="block truncate font-serif text-xs italic text-pine/65">
                              {c.tagline}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right: Featured / Flash Picks (lg+) */}
                {featured.length > 0 && (
                  <div className="hidden flex-col border-l border-pine/10 pl-5 lg:flex">
                    <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-leaf">
                      Featured Picks
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {featured.map((p) => (
                        <li key={p.id}>
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={onCloseImmediate}
                            className="group flex items-center gap-3 rounded-2xl p-1.5 transition-colors hover:bg-mist"
                          >
                            <span className="grid size-13 shrink-0 place-items-center overflow-hidden rounded-xl bg-mist">
                              <ProductImage
                                src={p.image}
                                sizes="52px"
                                className="size-[88%] transition-transform duration-300 group-hover:scale-105"
                              />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[0.7rem] font-medium text-pine/60">
                                {p.categoryName}
                              </span>
                              <span className="block truncate text-sm font-semibold text-pine group-hover:text-leaf">
                                {p.name}
                              </span>
                              <span className="flex items-baseline gap-1.5 text-xs">
                                <span className="font-bold text-leaf">{money(p.price)}</span>
                                {p.was && <s className="text-pine/45">{money(p.was)}</s>}
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/shop?tag=Trending+Now"
                      onClick={onCloseImmediate}
                      className="mt-auto inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-leaf hover:text-pine"
                    >
                      See trending products <Icon name="arrow" width={14} height={14} />
                    </Link>
                  </div>
                )}
              </div>

              {/* Full-width bottom Special Offer bar */}
              {(promo?.bundlePercent || promo?.offerPercent) && (
                <Link
                  href={promo.bundlePercent ? "/shop/bundles" : "/shop"}
                  onClick={onCloseImmediate}
                  className="group flex flex-wrap items-center justify-between gap-3 border-t border-pine/10 bg-linear-to-r from-mint via-[#f7fff9] to-cream px-5 py-3.5 transition-colors hover:from-mint hover:to-mint lg:px-6"
                >
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-leaf/20 bg-white px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-leaf shadow-2xs">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-amber" />
                      Special Offer
                    </span>
                    <p className="text-sm font-bold text-pine sm:text-[0.95rem]">
                      {promo.bundlePercent
                        ? `Save up to ${promo.bundlePercent}% on bundles`
                        : `Get ${promo.offerPercent}% off`}
                    </p>
                    {promo.offerCode && (
                      <span className="rounded-full border border-dashed border-leaf/40 bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-pine">
                        Code: <span className="font-bold text-leaf">{promo.offerCode}</span>
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pine px-4 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-pine-deep">
                    {promo.bundlePercent ? "Browse Bundles" : "Shop Offer"}
                    <Icon name="arrow" width={14} height={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Search({
  autoFocus = false,
  onDone,
  dropdownClassName = "sm:min-w-80",
}: {
  autoFocus?: boolean;
  onDone?: () => void;
  dropdownClassName?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [close] = useState(() => () => setOpen(false));
  const ref = useDismiss(open, close);
  const router = useRouter();
  const [found, setFound] = useState<{ query: string; total: number; items: Product[] }>({ query: "", total: 0, items: [] });
  const wanted = query.trim();
  useEffect(() => {
    if (!wanted) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(wanted)}`, { signal: abort.signal });
        if (response.ok) setFound({ query: wanted, ...(await response.json()) });
      } catch {
        // Typed again, or offline: pressing Enter still opens the results page.
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [wanted]);
  const allResults = `/shop?q=${encodeURIComponent(wanted)}`;

  return (
    <div ref={ref} className="relative w-full min-w-0">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!wanted) return;
          close();
          onDone?.();
          router.push(allResults);
        }}
      >
        <label className="flex h-12 items-center gap-3 rounded-full border border-white/70 px-4 focus-within:bg-white/10 focus-within:ring-2 focus-within:ring-white">
          <Icon name="search" className="shrink-0" />
          <input
            type="search"
            autoFocus={autoFocus}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full min-w-0 text-ellipsis bg-transparent text-base outline-none placeholder:text-white/85 sm:text-sm"
          />
        </label>
      </form>
      {open && wanted !== "" && (
        <div className={`absolute inset-x-0 top-full z-30 mt-2 rounded-2xl bg-white p-2 text-pine shadow-xl ring-1 ring-pine/10 [--focus:var(--color-leaf)] ${dropdownClassName}`}>
          <p role="status" className="px-3 py-1.5 text-xs">
            {found.query !== wanted ? "Searching…" : found.total ? `${found.total} ${found.total === 1 ? "match" : "matches"}` : `Nothing matches “${wanted}”. Try a category such as “vitamins”.`}
          </p>
          <ul>
            {found.items.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-mint">
                <Link
                  href={`/product/${p.slug}`}
                  onClick={() => {
                    close();
                    onDone?.();
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 text-sm"
                >
                  <ProductImage src={p.image} sizes="48px" className="size-12 shrink-0" />
                  <span className="min-w-0">
                    <span className="line-clamp-1 font-semibold">{p.name}</span>
                    <span>{money(p.price)}</span>
                  </span>
                </Link>
                <button type="button" disabled={p.stock === 0} onClick={() => addToCart(p)} aria-label={`Add ${p.name} to cart`} className="grid size-10 shrink-0 place-items-center rounded-full bg-pine text-white hover:bg-pine-deep disabled:opacity-40">
                  <Icon name="plus" width={18} height={18} />
                </button>
              </li>
            ))}
          </ul>
          {found.total > found.items.length && (
            <Link
              href={allResults}
              onClick={() => {
                close();
                onDone?.();
              }}
              className="block rounded-xl px-3 py-2.5 text-center text-sm font-semibold hover:bg-mint"
            >
              See all {found.total} results
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

const pageLink = "flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-sm font-semibold hover:bg-white/15 aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8 xl:px-3.5 xl:text-base";

function PageLinks({
  categories,
  featured = [],
  promo,
  path = "",
}: {
  categories: Category[];
  featured?: NavFeatured[];
  promo?: NavPromo;
  path?: string;
}) {
  const [megaOpen, setMegaOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const hoveredAt = useRef(0);
  const closeMega = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setMegaOpen(false);
  };
  const navRef = useDismiss(megaOpen, closeMega);
  const inShop = /^\/(shop|product)(\/|$)/.test(path);

  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  const openMega = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (!megaOpen) hoveredAt.current = performance.now();
    setMegaOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setMegaOpen(false);
      closeTimer.current = null;
    }, 150);
  };

  const toggleMegaClick = () => {
    if (megaOpen && performance.now() - hoveredAt.current < 300) return;
    if (megaOpen) closeMega();
    else openMega();
  };

  return (
    <nav ref={navRef} aria-label="Main" className="hidden md:block md:max-lg:group-data-scrolled/nav:hidden">
      <ul className="flex items-center">
        {mainLinks.map((l) => (
          <li key={l.href}>
            {l.href === "/shop" ? (
              <MegaShopMenu
                categories={categories}
                featured={featured}
                promo={promo}
                inShop={inShop}
                open={megaOpen}
                onOpen={openMega}
                onScheduleClose={scheduleClose}
                onCloseImmediate={closeMega}
                onToggleClick={toggleMegaClick}
                linkClass={`${pageLink} ${inShop ? "underline decoration-2 underline-offset-8" : ""}`}
              />
            ) : (
              <Link
                href={l.href}
                onClick={closeMega}
                aria-current={path === l.href ? "page" : undefined}
                className={
                  l.href === "/my-work"
                    ? `${pageLink} bg-white/12 text-mint ring-1 ring-white/25 hover:bg-white/20`
                    : pageLink
                }
              >
                {l.href === "/my-work" && <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />}
                {l.name}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

const CurrentPageLinks = ({
  categories,
  featured,
  promo,
}: {
  categories: Category[];
  featured?: NavFeatured[];
  promo?: NavPromo;
}) => <PageLinks categories={categories} featured={featured} promo={promo} path={usePathname()} />;

const ring = "grid size-10 shrink-0 place-items-center rounded-full border border-white/70 hover:bg-white/10 sm:size-11";

const Badge = ({ count }: { count: number }) => count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-amber px-1 text-xs font-bold text-pine-deep">{count}</span>;

export function Header({
  categories,
  featured = [],
  promo,
}: {
  categories: Category[];
  featured?: NavFeatured[];
  promo?: NavPromo;
}) {
  const store = useStore();
  const router = useRouter();
  const count = cartCount(store.cart);
  const header = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [closeMobileSearch] = useState(() => () => setMobileSearchOpen(false));
  const stickyMobileRef = useDismiss(scrolled && mobileSearchOpen, closeMobileSearch);

  useEffect(() => {
    const update = () => {
      const next = (header.current?.getBoundingClientRect().top ?? 0) < 0;
      setScrolled(next);
      if (!next) setMobileSearchOpen(false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    // The outer header holds the space and the notch; the bar inside becomes fixed on scroll.
    <header ref={header} className="on-pine relative z-30 h-[125px] rounded-t-[2rem] bg-pine text-white sm:h-[146px] lg:h-[82px]">
      {/* White tab that notches the logo into the green panel */}
      <svg viewBox="0 0 290 120" className="pointer-events-none absolute left-0 top-0 h-[90px] w-auto text-white sm:h-[120px]" aria-hidden="true">
        <path d="M-1 -1H290C268 -1 257 5 248 20L223 62C214 76 205 82 188 82H32A32 38 0 0 0 0 120H-1Z" fill="currentColor" />
      </svg>
      <div data-scrolled={scrolled || undefined} className="group/nav absolute inset-0 data-scrolled:fixed data-scrolled:bottom-auto data-scrolled:bg-pine data-scrolled:px-3 data-scrolled:shadow-lg data-scrolled:shadow-pine-deep/25 sm:data-scrolled:px-5">
        {/* Sticky Mobile Bar (< lg when scrolled): Left Menu, Center Logo, Right Search + Cart */}
        <div ref={stickyMobileRef} className="relative hidden max-lg:group-data-scrolled/nav:block">
          <div className="flex h-16 items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                openMenu();
              }}
              aria-label="Open menu"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-pine transition hover:bg-white active:scale-95"
            >
              <Icon name="menu" />
            </button>

            <Link
              href="/"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="KG Pharma home"
              className="absolute left-1/2 flex -translate-x-1/2 items-center text-white"
            >
              <Logo className="!text-lg sm:!text-xl" />
            </Link>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-expanded={mobileSearchOpen}
                aria-label={mobileSearchOpen ? "Close search" : "Search products"}
                onClick={() => setMobileSearchOpen((v) => !v)}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-white/70 text-white transition hover:bg-white/10 active:scale-95"
              >
                <Icon name={mobileSearchOpen ? "close" : "search"} className="size-4.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  openCart();
                }}
                aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
                className={`${ring} relative`}
              >
                <Icon name="basket" />
                <Badge count={count} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileSearchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="border-t border-white/15 pb-3 pt-2.5"
              >
                <Search autoFocus onDone={() => setMobileSearchOpen(false)} dropdownClassName="" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Standard Header (Desktop always, Mobile when not scrolled) */}
        <div className="relative mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-y-4 pr-3 min-[375px]:pr-4 max-lg:group-data-scrolled/nav:hidden sm:pr-8 lg:flex-nowrap lg:gap-5 lg:group-data-scrolled/nav:h-[72px] lg:group-data-scrolled/nav:pr-8">
          <Link href="/" className="relative flex h-[61px] w-[195px] shrink-0 items-center pl-3 text-pine group-data-scrolled/nav:h-full group-data-scrolled/nav:w-auto group-data-scrolled/nav:pl-1 group-data-scrolled/nav:text-white sm:h-[82px] sm:w-[275px] sm:pl-5 sm:group-data-scrolled/nav:pl-5 lg:group-data-scrolled/nav:w-[275px]" aria-label="KG Pharma home">
            <Logo nameClass="max-sm:group-data-scrolled/nav:hidden" />
          </Link>

          <div className="order-3 flex w-full items-center gap-2 pl-4 group-data-scrolled/nav:order-none group-data-scrolled/nav:w-auto group-data-scrolled/nav:min-w-0 group-data-scrolled/nav:flex-1 group-data-scrolled/nav:pl-0 sm:pl-8 lg:order-none lg:w-auto lg:flex-1 lg:pl-0">
            <button type="button" onClick={openMenu} aria-label="Open menu" className="grid size-12 shrink-0 place-items-center rounded-full bg-mint text-pine hover:bg-white lg:hidden">
              <Icon name="menu" />
            </button>
            <Suspense fallback={<PageLinks categories={categories} featured={featured} promo={promo} />}>
              <CurrentPageLinks categories={categories} featured={featured} promo={promo} />
            </Suspense>
            <Search />
          </div>

          <div className="flex items-center gap-1 min-[375px]:gap-1.5 sm:gap-2">
            <div className="max-sm:group-data-scrolled/nav:hidden">
              <Menu
                label={store.user ? `Account menu for ${store.user.name || store.user.email}` : "Account menu"}
                align="right-0"
                buttonClass={ring}
                header={store.user ? { name: store.user.name, email: store.user.email, admin: store.user.admin } : undefined}
                items={[
                  ...(store.user?.admin ? [{ name: "Admin Dashboard", note: "Manage the store", href: "/admin", icon: "admin" as const, tone: "accent" as const }] : []),
                  store.user
                    ? { name: "My Account", note: "Profile & saved addresses", href: "/account", icon: "account" as const }
                    : { name: "Sign In", note: "Or create an account", href: "/login", icon: "account" as const, tone: "accent" as const },
                  { name: "My Orders", note: "View past orders", href: "/account#orders", icon: "orders" as const },
                  { name: "Track Order", note: "Check delivery status", href: "/track-order", icon: "track" as const },
                  ...(store.user
                    ? [{ name: "Sign Out", icon: "signout" as const, tone: "danger" as const, onSelect: async () => { await signOut(); await syncSession(); router.push("/"); } }]
                    : []),
                ]}
              >
                {store.user ? <span className="text-base font-bold">{(store.user.name || store.user.email).charAt(0).toUpperCase()}</span> : <Icon name="user" />}
              </Menu>
            </div>
            <Link href="/wishlist" aria-label={`Wishlist, ${store.wishlist.length} saved`} className={`${ring} relative max-sm:group-data-scrolled/nav:hidden`}>
              <Icon name="heart" />
              <Badge count={store.wishlist.length} />
            </Link>
            <button type="button" onClick={openCart} aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`} className={`${ring} relative`}>
              <Icon name="basket" />
              <Badge count={count} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
