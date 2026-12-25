"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/actions/account";
import { helpLinks, mainLinks } from "@/lib/links";
import { closeMenu, syncSession, useStore } from "@/lib/store";
import type { Category } from "@/lib/types";
import { Drawer } from "./drawer";

const link = "block rounded-xl px-3 py-2.5 font-medium hover:bg-mint";

export function MobileMenu({ categories }: { categories: Category[] }) {
  const { menuOpen, user } = useStore();
  const router = useRouter();
  const pages = mainLinks.filter((l) => l.href !== "/shop");
  const groups = [
    { title: "Pages", links: pages },
    { title: "Shop", links: [{ name: "All Products", href: "/shop" }, ...categories.map((c) => ({ name: c.name, href: `/shop/${c.slug}` }))] },
    { title: "Your account", links: [...(user?.admin ? [{ name: "Admin Dashboard", href: "/admin" }] : []), user ? { name: "My Account", href: "/account" } : { name: "Sign In or Register", href: "/login" }, { name: "Wishlist", href: "/wishlist" }, { name: "Track Order", href: "/track-order" }] },
    { title: "Help", links: helpLinks.filter((l) => !pages.some((p) => p.href === l.href)) },
  ];
  return (
    <Drawer open={menuOpen} onClose={closeMenu} title="Menu" side="left">
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-8">
        {user && <p className="px-3 pb-2">Hello, <b>{user.name || user.email}</b></p>}
        {groups.map((g) => (
          <section key={g.title} className="border-t border-pine/10 py-3">
            <h3 className="px-3 pb-1 font-serif italic">{g.title}</h3>
            <ul>{g.links.map((l) => <li key={l.href}><Link href={l.href} onClick={closeMenu} className={link}>{l.name}</Link></li>)}</ul>
          </section>
        ))}
        {user && <button type="button" onClick={async () => { closeMenu(); await signOut(); await syncSession(); router.push("/"); }} className={`${link} w-full text-left`}>Sign Out</button>}
      </nav>
    </Drawer>
  );
}
