"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { signOut } from "@/lib/actions/account";
import { money } from "@/lib/format";
import { mainLinks } from "@/lib/links";
import { addToCart, cartCount, openCart, openMenu, syncSession, useStore } from "@/lib/store";
import type { Category, Product } from "@/lib/types";
import { Icon, Logo } from "./icons";
import { ProductImage } from "./product-image";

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

type MenuItem = { name: string; note?: string } & ({ href: string } | { onSelect: () => void });

function Menu({ label, buttonClass, children, items, align = "left-0", hover = false }: {
  label: string;
  buttonClass: string;
  children: ReactNode;
  items: MenuItem[];
  align?: "left-0" | "right-0";
  /** Also open when a mouse rests on it. Touch and keyboard always use the button. */
  hover?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [close] = useState(() => () => setOpen(false));
  const ref = useDismiss(open, close);
  const itemClass = "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-mint";
  const onMouse = (value: boolean) => (hover ? (e: PointerEvent) => e.pointerType === "mouse" && setOpen(value) : undefined);
  return (
    <div ref={ref} onPointerEnter={onMouse(true)} onPointerLeave={onMouse(false)} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={label}
        // A mouse has already opened it by hovering, so its click must not close it again.
        onClick={(e) => setOpen(hover && (e.nativeEvent as globalThis.PointerEvent).pointerType === "mouse" ? true : !open)}
        className={buttonClass}
      >
        {children}
      </button>
      {open && (
        <div className={`absolute top-full z-30 pt-2 ${align}`}>
        <ul className="w-60 rounded-2xl bg-white p-2 text-pine shadow-xl ring-1 ring-pine/10 [--focus:var(--color-leaf)]">
          {items.map((item) => {
            const content = (
              <span>
                <span className="block text-sm font-semibold">{item.name}</span>
                {item.note && <span className="block font-serif text-xs italic">{item.note}</span>}
              </span>
            );
            return (
              <li key={item.name}>
                {"href" in item ? (
                  <Link href={item.href} onClick={close} className={itemClass}>{content}</Link>
                ) : (
                  <button type="button" onClick={() => { item.onSelect(); close(); }} className={itemClass}>{content}</button>
                )}
              </li>
            );
          })}
        </ul>
        </div>
      )}
    </div>
  );
}

function Search() {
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
          router.push(allResults);
        }}
      >
      <label className="flex h-12 items-center gap-3 rounded-full border border-white/70 px-4 focus-within:bg-white/10 focus-within:ring-2 focus-within:ring-white">
        <Icon name="search" className="shrink-0" />
        <input
          type="search"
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
        <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl sm:min-w-80 bg-white max-sm:group-data-scrolled/nav:fixed max-sm:group-data-scrolled/nav:inset-x-3 max-sm:group-data-scrolled/nav:top-16 p-2 text-pine shadow-xl [--focus:var(--color-leaf)] ring-1 ring-pine/10">
          <p role="status" className="px-3 py-1.5 text-xs">
            {found.query !== wanted ? "Searching…" : found.total ? `${found.total} ${found.total === 1 ? "match" : "matches"}` : `Nothing matches “${wanted}”. Try a category such as “vitamins”.`}
          </p>
          <ul>
            {found.items.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-mint">
                <Link href={`/product/${p.slug}`} onClick={close} className="flex min-w-0 flex-1 items-center gap-3 text-sm">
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
            <Link href={allResults} onClick={close} className="block rounded-xl px-3 py-2.5 text-center text-sm font-semibold hover:bg-mint">See all {found.total} results</Link>
          )}
        </div>
      )}
    </div>
  );
}

const pageLink = "flex h-11 items-center gap-1 whitespace-nowrap rounded-full px-3 text-sm font-semibold hover:bg-white/15 aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8 xl:px-4 xl:text-base";

function PageLinks({ categories, path = "" }: { categories: Category[]; path?: string }) {
  const inShop = /^\/(shop|product)(\/|$)/.test(path);
  return (
    <nav aria-label="Main" className="hidden md:block md:max-lg:group-data-scrolled/nav:hidden">
      <ul className="flex items-center">
        {mainLinks.map((l) => (
          <li key={l.href}>
            {l.href === "/shop" ? (
              <Menu
                hover
                label="Shop, show categories"
                buttonClass={`${pageLink} ${inShop ? "underline decoration-2 underline-offset-8" : ""}`}
                items={[{ name: "All Products", note: "Browse the full range", href: "/shop" }, ...categories.map((c) => ({ name: c.name, note: c.tagline, href: `/shop/${c.slug}` }))]}
              >
                {l.name}
                <Icon name="chevron" width={16} height={16} />
              </Menu>
            ) : (
              <Link href={l.href} aria-current={path === l.href ? "page" : undefined} className={pageLink}>{l.name}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

const CurrentPageLinks = ({ categories }: { categories: Category[] }) => <PageLinks categories={categories} path={usePathname()} />;

const ring = "grid size-10 shrink-0 place-items-center rounded-full border border-white/70 hover:bg-white/10 sm:size-11";

const Badge = ({ count }: { count: number }) => count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-amber px-1 text-xs font-bold text-pine-deep">{count}</span>;

export function Header({ categories }: { categories: Category[] }) {
  const store = useStore();
  const router = useRouter();
  const count = cartCount(store.cart);
  const header = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled((header.current?.getBoundingClientRect().top ?? 0) < 0);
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
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-y-4 pr-3 min-[375px]:pr-4 group-data-scrolled/nav:h-16 group-data-scrolled/nav:flex-nowrap group-data-scrolled/nav:gap-3 group-data-scrolled/nav:pr-1 sm:pr-8 sm:group-data-scrolled/nav:pr-8 lg:flex-nowrap lg:gap-5 lg:group-data-scrolled/nav:h-[72px]">
        <Link href="/" className="relative flex h-[61px] w-[195px] shrink-0 items-center pl-3 text-pine group-data-scrolled/nav:h-full group-data-scrolled/nav:w-auto group-data-scrolled/nav:pl-1 group-data-scrolled/nav:text-white sm:h-[82px] sm:w-[275px] sm:pl-5 sm:group-data-scrolled/nav:pl-5 lg:group-data-scrolled/nav:w-[275px]" aria-label="KG Pharma home">
          <Logo nameClass="max-sm:group-data-scrolled/nav:hidden" />
        </Link>

        <div className="order-3 flex w-full items-center gap-2 pl-4 group-data-scrolled/nav:order-none group-data-scrolled/nav:w-auto group-data-scrolled/nav:min-w-0 group-data-scrolled/nav:flex-1 group-data-scrolled/nav:pl-0 sm:pl-8 lg:order-none lg:w-auto lg:flex-1 lg:pl-0">
          <button type="button" onClick={openMenu} aria-label="Open menu" className="grid size-12 shrink-0 place-items-center rounded-full bg-mint text-pine hover:bg-white lg:hidden">
            <Icon name="menu" />
          </button>
          <Suspense fallback={<PageLinks categories={categories} />}><CurrentPageLinks categories={categories} /></Suspense>
          <Search />
        </div>

        <div className="flex items-center gap-1 min-[375px]:gap-1.5 sm:gap-2">
          <div className="max-[359px]:hidden max-sm:group-data-scrolled/nav:hidden">
            <Menu
              label={store.user ? `Account menu for ${store.user.name || store.user.email}` : "Account menu"}
              align="right-0"
              buttonClass={ring}
              items={[
                ...(store.user?.admin ? [{ name: "Admin Dashboard", note: "Manage the store", href: "/admin" }] : []),
                store.user ? { name: "My Account", note: store.user.name || store.user.email, href: "/account" } : { name: "Sign In", note: "Or create an account", href: "/login" },
                { name: "My Orders", href: "/account#orders" },
                { name: "Track Order", href: "/track-order" },
                ...(store.user ? [{ name: "Sign Out", onSelect: async () => { await signOut(); await syncSession(); router.push("/"); } }] : []),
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
