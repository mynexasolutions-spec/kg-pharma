import Link from "next/link";
import type { ReactNode } from "react";
import { statusLabels, type OrderStatus } from "@/lib/types";
import { button } from "@/lib/ui";

export function AdminHeader({ title, intro, back, children }: { title: string; intro?: ReactNode; back?: { name: string; href: string }; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && <Link href={back.href} className="text-sm underline underline-offset-4">Back to {back.name}</Link>}
        <h1 className="mt-1 break-words text-3xl font-bold tracking-tight">{title}</h1>
        {intro && <p className="mt-1 max-w-[65ch]">{intro}</p>}
      </div>
      {children}
    </header>
  );
}

export const Card = ({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) => (
  <section className={`min-w-0 rounded-2xl border border-pine/12 bg-white p-5 ${className}`}>
    {title && <h2 className="mb-4 text-lg font-bold tracking-tight">{title}</h2>}
    {children}
  </section>
);

const tones: Record<OrderStatus, string> = { received: "bg-[#fff1d6] text-[#7a4600]", packed: "bg-[#e4eefc] text-[#1c4587]", shipped: "bg-[#e4eefc] text-[#1c4587]", delivered: "bg-[#dff5e6] text-pine", cancelled: "bg-[#eceff1] text-[#46545b]" };
export const StatusBadge = ({ status }: { status: OrderStatus }) => <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[status]}`}>{statusLabels[status]}</span>;

export function Table({ head, children, label }: { head: string[]; children: ReactNode; label: string }) {
  return (
    <div role="region" tabIndex={0} aria-label={label} className="relative overflow-x-auto rounded-2xl border border-pine/12 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-pine/12 bg-mist"><tr>{head.map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-pine/10 [&_td]:px-4 [&_td]:py-3">{children}</tbody>
      </table>
    </div>
  );
}

export const Nothing = ({ children }: { children: ReactNode }) => <p className="rounded-2xl border border-dashed border-pine/30 bg-white px-6 py-12 text-center">{children}</p>;

export function Search({ q, label, keep = {} }: { q: string; label: string; keep?: Record<string, string> }) {
  return (
    <form role="search" className="mb-4 flex max-w-lg gap-2">
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <input key={q} type="search" name="q" defaultValue={q} aria-label={label} placeholder={label} className="h-11 min-w-0 flex-1 rounded-xl border border-pine/40 bg-white px-4" />
      <button type="submit" className={`${button.outline} h-11 rounded-xl px-5`}>Search</button>
    </form>
  );
}

export function Pager({ page, total, size, params = {} }: { page: number; total: number; size: number; params?: Record<string, string> }) {
  const last = Math.max(1, Math.ceil(total / size));
  if (last === 1) return null;
  const to = (n: number) => `?${new URLSearchParams([...Object.entries(params).filter(([, v]) => v), ["page", String(n)]])}`;
  const style = `${button.outline} h-10 px-4`;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-4 text-sm">
      {page > 1 ? <Link href={to(page - 1)} className={style}>Previous</Link> : <span />}
      <span>Page {page} of {last}</span>
      {page < last ? <Link href={to(page + 1)} className={style}>Next</Link> : <span />}
    </nav>
  );
}
