import Link from "next/link";
import { helpLinks } from "@/lib/links";
import type { Category, Settings } from "@/lib/types";
import { Icon, Logo } from "./icons";
import { FadeIn } from "./motion";

const navLink =
  "inline-flex items-center gap-1.5 py-1.5 text-sm text-white/80 transition-all duration-200 hover:translate-x-1 hover:text-white";

export function Footer({ categories, settings: site }: { categories: Category[]; settings: Settings }) {
  const columns = [
    {
      title: "Shop",
      links: [{ name: "All Products", href: "/shop" }, ...categories.map((c) => ({ name: c.name, href: `/shop/${c.slug}` }))],
    },
    {
      title: "Your account",
      links: [
        { name: "My Account", href: "/account" },
        { name: "Wishlist", href: "/wishlist" },
        { name: "Cart", href: "/cart" },
        { name: "Track Order", href: "/track-order" },
      ],
    },
    {
      title: "Help",
      links: [...helpLinks, { name: "Privacy Policy", href: "/privacy" }, { name: "Terms and Conditions", href: "/terms" }],
    },
  ];

  return (
    <footer className="on-pine relative mt-20 w-full overflow-hidden border-t border-white/10 bg-linear-to-br from-pine via-[#024735] to-pine-deep text-white">
      {/* Top highlight hairline */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/25 to-transparent" />

      {/* Top-right decorative circles (responsive) */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 sm:-right-24 sm:-top-24 lg:-right-28 lg:-top-28">
        <div className="relative flex size-56 items-center justify-center sm:size-80 lg:size-[26rem]">
          <div className="absolute inset-0 rounded-full bg-leaf/25 blur-3xl" />
          <div className="absolute inset-0 rounded-full border border-white/12 bg-white/[0.03]" />
          <div className="absolute inset-7 rounded-full border border-[#2fd191]/20 sm:inset-11 lg:inset-14" />
          <div className="size-20 rounded-full bg-[#2fd191]/[0.08] sm:size-32 lg:size-40" />
        </div>
      </div>

      {/* Bottom-left decorative circles (responsive) */}
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-20 sm:-bottom-24 sm:-left-24 lg:-bottom-28 lg:-left-28">
        <div className="relative flex size-52 items-center justify-center sm:size-72 lg:size-96">
          <div className="absolute inset-0 rounded-full bg-amber/12 blur-3xl" />
          <div className="absolute inset-0 rounded-full border border-white/12 bg-white/[0.03]" />
          <div className="absolute inset-6 rounded-full border border-white/10 bg-mint/[0.04] sm:inset-10 lg:inset-12" />
        </div>
      </div>

      <FadeIn className="relative z-10 mx-auto max-w-[1440px] px-4 pb-36 pt-14 sm:px-8 sm:pt-16 lg:pb-12 lg:pr-28">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr] lg:gap-16">
          {/* Brand, disclaimer, and contact */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Logo />
              {site.hours && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-xs">
                  <Icon name="clock" className="size-3.5 text-[#2fd191]" />
                  {site.hours}
                </span>
              )}
            </div>
            <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-white/75">
              {site.disclaimer}
            </p>
            <address className="mt-6 flex flex-col items-start gap-2.5 text-sm not-italic">
              <a
                href={`tel:${site.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/8 px-3.5 py-2 text-white/90 transition-colors hover:border-[#2fd191]/40 hover:bg-white/14 hover:text-white"
              >
                <Icon name="phone" className="size-4 shrink-0 text-[#2fd191]" />
                <span>{site.phone}</span>
              </a>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/8 px-3.5 py-2 text-white/90 transition-colors hover:border-[#2fd191]/40 hover:bg-white/14 hover:text-white"
              >
                <Icon name="mail" className="size-4 shrink-0 text-[#2fd191]" />
                <span>{site.email}</span>
              </a>
              {site.address && (
                <span className="inline-flex items-start gap-2.5 px-1 pt-1 text-white/75">
                  <Icon name="pin" className="mt-0.5 size-4 shrink-0 text-[#2fd191]" />
                  <span>{site.address}</span>
                </span>
              )}
            </address>
          </div>

          {/* Navigation columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((c) => (
              <div key={c.title}>
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#2fd191]">
                  {c.title}
                </h2>
                <ul className="mt-3.5 space-y-0.5">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={navLink}>
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/12 pt-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 KG Pharma. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-white">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-white">Terms</Link>
            <Link href="/shipping-returns" className="transition-colors hover:text-white">Shipping &amp; Returns</Link>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 font-semibold text-white transition-colors hover:bg-white/16"
            >
              Back to top
              <Icon name="arrow" className="size-3.5 -rotate-90" />
            </a>
          </div>
        </div>
      </FadeIn>
    </footer>
  );
}
