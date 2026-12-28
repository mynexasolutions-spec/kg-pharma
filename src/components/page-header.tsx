import Link from "next/link";
import type { ReactNode } from "react";

type Crumb = { name: string; href: string };

/** Green band that joins the header on every page except home. */
export function PageHeader({ title, intro, trail = [], children }: { title?: string; intro?: ReactNode; trail?: Crumb[]; children?: ReactNode }) {
  return (
    <div className="on-pine relative overflow-hidden rounded-b-[1.75rem] bg-linear-to-br from-pine via-[#024735] to-pine-deep px-4 pb-5 pt-4 text-white sm:rounded-b-[2rem] sm:px-10 sm:pb-8 sm:pt-7 lg:px-12 lg:pb-10 lg:pt-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full bg-leaf/25 blur-3xl sm:size-72" />
      <div className="relative z-10">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 text-xs text-white/80 sm:text-sm">
            {[{ name: "Home", href: "/" }, ...trail].map((c, i) => (
              <li key={c.href} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                <Link href={c.href} className="py-0.5 underline-offset-4 hover:text-white hover:underline">{c.name}</Link>
              </li>
            ))}
          </ol>
        </nav>
        {title && (
          <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] sm:mt-3 sm:text-4xl lg:text-5xl lg:leading-tight">
            {title}
          </h1>
        )}
        {intro && (
          <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-white/85 sm:mt-2.5 sm:text-base lg:text-lg">
            {intro}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

export const PageBody = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`px-0.5 pt-6 sm:px-4 sm:pt-9 lg:pt-12 ${className}`}>{children}</div>
);
