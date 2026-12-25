import Link from "next/link";
import type { ReactNode } from "react";

type Crumb = { name: string; href: string };

/** Green band that joins the header on every page except home. */
export function PageHeader({ title, intro, trail = [], children }: { title?: string; intro?: ReactNode; trail?: Crumb[]; children?: ReactNode }) {
  return (
    <div className="on-pine rounded-b-[2rem] bg-pine px-5 pb-8 pt-8 text-white sm:px-12 sm:pb-12 lg:pt-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 text-sm text-white/85">
          {[{ name: "Home", href: "/" }, ...trail].map((c, i) => (
            <li key={c.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              <Link href={c.href} className="py-1 underline-offset-4 hover:text-white hover:underline">{c.name}</Link>
            </li>
          ))}
        </ol>
      </nav>
      {title && <h1 className="mt-3 text-balance text-4xl leading-tight tracking-[-0.03em] sm:text-5xl sm:leading-tight">{title}</h1>}
      {intro && <p className="mt-3 max-w-[56ch] text-lg text-white/90">{intro}</p>}
      {children}
    </div>
  );
}

export const PageBody = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`px-1 pt-10 sm:px-4 lg:pt-14 ${className}`}>{children}</div>
);
