import Link from "next/link";
import type { ReactNode } from "react";
import { statusLabels, type OrderStatus } from "@/lib/types";
import { button } from "@/lib/ui";
import { AdminFade } from "./motion";

export function AdminHeader({
  title,
  intro,
  back,
  children,
}: {
  title: string;
  intro?: ReactNode;
  back?: { name: string; href: string };
  children?: ReactNode;
}) {
  return (
    <AdminFade y={8} className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-pine/15 bg-white px-3 py-1 text-xs font-semibold text-pine transition hover:border-pine/35 hover:bg-mint"
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
            Back to {back.name}
          </Link>
        )}
        <h1 className="break-words text-2xl font-bold tracking-tight text-pine-deep sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1 max-w-[70ch] text-sm text-pine/75">{intro}</p>}
      </div>
      {children && <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">{children}</div>}
    </AdminFade>
  );
}

export const Card = ({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={`min-w-0 rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_24px_-14px_rgb(2_79_58/0.09)] sm:p-5 ${className}`}
  >
    {(title || action) && (
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          {title && <h2 className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">{title}</h2>}
          {subtitle && <p className="mt-0.5 text-xs text-pine/65">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

const tones: Record<OrderStatus, { pill: string; dot: string }> = {
  received: { pill: "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/25", dot: "bg-[#f59e0b]" },
  packed: { pill: "bg-[#e8f0fe] text-[#1e40af] ring-1 ring-[#3b82f6]/20", dot: "bg-[#3b82f6]" },
  shipped: { pill: "bg-[#e0f2fe] text-[#075985] ring-1 ring-[#0ea5e9]/25", dot: "bg-[#0284c7]" },
  delivered: { pill: "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25", dot: "bg-leaf" },
  cancelled: { pill: "bg-[#f1f5f9] text-[#475569] ring-1 ring-[#94a3b8]/25", dot: "bg-[#64748b]" },
};

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[status].pill}`}>
    <span className={`size-1.5 rounded-full ${tones[status].dot}`} aria-hidden="true" />
    {statusLabels[status]}
  </span>
);

export function Table({ head, children, label }: { head: string[]; children: ReactNode; label: string }) {
  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={label}
      className="relative overflow-x-auto rounded-2xl border border-pine/10 bg-white shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_24px_-14px_rgb(2_79_58/0.09)]"
    >
      <table className="w-full text-left text-sm">
        <thead className="border-b border-pine/10 bg-mist/80 text-xs uppercase tracking-wider text-pine/70">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-pine/8 [&_td]:px-4 [&_td]:py-3.5">{children}</tbody>
      </table>
    </div>
  );
}

export const Nothing = ({ children }: { children: ReactNode }) => (
  <AdminFade className="rounded-2xl border border-dashed border-pine/25 bg-white px-5 py-12 text-center shadow-xs">
    <div className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-mint text-leaf">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    </div>
    <p className="text-sm font-medium text-pine/80">{children}</p>
  </AdminFade>
);

export function Search({ q, label, keep = {} }: { q: string; label: string; keep?: Record<string, string> }) {
  return (
    <form role="search" className="mb-4 flex w-full max-w-xl gap-2">
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <div className="relative min-w-0 flex-1">
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-pine/50"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          aria-label={label}
          placeholder={label}
          className="h-11 w-full rounded-xl border border-pine/20 bg-white pr-3.5 pl-10 text-sm text-pine shadow-2xs transition placeholder:text-pine/45 focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none"
        />
      </div>
      <button type="submit" className={`${button.outline} h-11 shrink-0 rounded-xl border-pine/25 bg-white px-4 sm:px-5`}>
        Search
      </button>
    </form>
  );
}

export function Pager({ page, total, size, params = {} }: { page: number; total: number; size: number; params?: Record<string, string> }) {
  const last = Math.max(1, Math.ceil(total / size));
  if (last === 1) return null;
  const to = (n: number) => `?${new URLSearchParams([...Object.entries(params).filter(([, v]) => v), ["page", String(n)]])}`;
  const style = `${button.outline} h-10 border-pine/25 bg-white px-4 text-xs sm:text-sm`;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white px-3.5 py-2.5 text-sm shadow-2xs">
      {page > 1 ? (
        <Link href={to(page - 1)} className={style}>
          Previous
        </Link>
      ) : (
        <span className="w-20" />
      )}
      <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold tabular-nums text-pine/80">
        Page {page} of {last}
      </span>
      {page < last ? (
        <Link href={to(page + 1)} className={style}>
          Next
        </Link>
      ) : (
        <span className="w-20" />
      )}
    </nav>
  );
}
