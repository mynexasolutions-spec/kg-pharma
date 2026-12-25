"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { signOut } from "@/lib/actions/account";
import { syncSession } from "@/lib/store";

const groups = [
  { title: "Store", links: [["Overview", "/admin"], ["Orders", "/admin/orders"], ["Products", "/admin/products"], ["Categories", "/admin/categories"], ["Promo Codes", "/admin/promos"]] },
  { title: "People", links: [["Customers", "/admin/customers"], ["Product Reviews", "/admin/reviews"], ["Messages", "/admin/messages"]] },
  { title: "Content", links: [["Home and Settings", "/admin/settings"], ["Brands", "/admin/brands"], ["Home Page Reviews", "/admin/testimonials"], ["FAQ", "/admin/faqs"], ["Pages", "/admin/pages"]] },
] as const;

const link = "flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-white/90 hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-pine";

export function AdminNav({ name }: { name: string }) {
  const path = usePathname();
  const router = useRouter();
  const nav = useRef<HTMLElement>(null);
  // On phones the menu is one scrolling row: bring the current page into view.
  useEffect(() => {
    const row = nav.current;
    const here = row?.querySelector<HTMLElement>("[aria-current=page]");
    if (row && here) row.scrollLeft = here.offsetLeft - (row.clientWidth - here.offsetWidth) / 2;
  }, [path]);
  const current = (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`)) || undefined;
  const leave = async () => {
    await signOut();
    await syncSession();
    router.push("/login");
  };
  return (
    <aside className="on-pine bg-pine text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 lg:block lg:px-6 lg:pt-6">
        <Link href="/admin" className="text-xl font-bold tracking-tight">KG Pharma</Link>
        <p className="truncate text-sm text-white/85">{name}</p>
      </div>
      <nav ref={nav} aria-label="Dashboard" className="no-scrollbar relative flex gap-1 overflow-x-auto px-3 py-3 lg:block lg:flex-1 lg:px-3 lg:py-6">
        {groups.map((g) => (
          <div key={g.title} className="flex gap-1 lg:mb-6 lg:block">
            <p className="hidden px-3 pb-1 text-sm text-white/75 lg:block">{g.title}</p>
            {g.links.map(([title, href]) => <Link key={href} href={href} aria-current={current(href) && "page"} className={link}>{title}</Link>)}
          </div>
        ))}
        <div className="flex gap-1 lg:block lg:border-t lg:border-white/20 lg:pt-4">
          <Link href="/" className={link}>View Store</Link>
          <button type="button" onClick={leave} className={`${link} lg:w-full`}>Sign Out</button>
        </div>
      </nav>
    </aside>
  );
}
