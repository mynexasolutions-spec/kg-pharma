import Link from "next/link";
import { helpLinks } from "@/lib/links";
import type { Category, Settings } from "@/lib/types";
import { Logo } from "./icons";

const link = "inline-block py-1.5 underline-offset-4 hover:underline";

export function Footer({ categories, settings: site }: { categories: Category[]; settings: Settings }) {
  const columns = [
    { title: "Shop", links: [{ name: "All Products", href: "/shop" }, ...categories.map((c) => ({ name: c.name, href: `/shop/${c.slug}` }))] },
    { title: "Your account", links: [{ name: "My Account", href: "/account" }, { name: "Wishlist", href: "/wishlist" }, { name: "Cart", href: "/cart" }, { name: "Track Order", href: "/track-order" }] },
    { title: "Help", links: [...helpLinks, { name: "Privacy Policy", href: "/privacy" }, { name: "Terms and Conditions", href: "/terms" }] },
  ];
  return (
    <footer className="mt-16 grid gap-10 border-t border-pine/10 px-2 pb-40 pt-12 text-sm sm:px-6 lg:grid-cols-[2fr_3fr] lg:pb-14 lg:pr-24">
      <div>
        <Logo />
        <p className="mt-4 max-w-[42ch] leading-relaxed">{site.disclaimer}</p>
        <address className="mt-4 flex flex-col items-start not-italic">
          <a href={`tel:${site.phone.replace(/\s/g, "")}`} className={link}>{site.phone}</a>
          <a href={`mailto:${site.email}`} className={link}>{site.email}</a>
          <span className="py-1.5">{site.address}</span>
        </address>
      </div>
      <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
        {columns.map((c) => (
          <div key={c.title}>
            <h2 className="text-base font-bold">{c.title}</h2>
            <ul className="mt-2">{c.links.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.name}</Link></li>)}</ul>
          </div>
        ))}
      </nav>
    </footer>
  );
}
