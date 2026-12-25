"use client";

import { useState } from "react";
import { money } from "@/lib/format";

type Day = { day: string; total: number; orders: number };
const label = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** Round the top of the scale up to a tidy number split in four. */
function scale(max: number) {
  const step = Math.max(max / 4, 500);
  const unit = 10 ** Math.floor(Math.log10(step));
  return [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= step)! * 4;
}

const short = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })}`;

export function SalesChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = scale(Math.max(...days.map((d) => d.total)));
  const best = days.reduce((a, d, i) => (d.total > days[a].total ? i : a), 0);
  const shown = active === null ? null : days[active];
  return (
    <figure>
      <div className="relative ml-11 h-56" onMouseLeave={() => setActive(null)}>
        {[4, 3, 2, 1, 0].map((n) => (
          <div key={n} aria-hidden="true" className={`absolute inset-x-0 border-t ${n ? "border-pine/10" : "border-pine/40"}`} style={{ bottom: `${n * 25}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs tabular-nums">{short((top / 4) * n)}</span>
          </div>
        ))}
        <ul className="absolute inset-0 flex">
          {days.map((d, i) => (
            <li key={d.day} className="relative h-full flex-1">
              {/* The whole column is the target, not just the bar. */}
              <button type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)} aria-label={`${label(d.day, { day: "numeric", month: "long" })}: ${money(d.total)}, ${d.orders} orders`} className="absolute inset-0 flex items-end justify-center">
                <span className={`block w-[60%] max-w-6 rounded-t bg-leaf transition-opacity ${active !== null && active !== i ? "opacity-50" : ""}`} style={{ height: `${(d.total / top) * 100}%` }} />
              </button>
              {i === best && d.total > 0 && active === null && <span aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 pb-1 text-xs font-semibold" style={{ bottom: `${(d.total / top) * 100}%` }}>{short(d.total)}</span>}
            </li>
          ))}
        </ul>
        {shown && active !== null && (
          <div aria-hidden="true" className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-pine/15 bg-white px-3 py-2 text-xs shadow-md" style={{ left: `${((active + 0.5) / days.length) * 100}%`, transform: `translateX(${active < 3 ? "-10%" : active > days.length - 4 ? "-90%" : "-50%"})` }}>
            <b className="block text-sm tabular-nums">{money(shown.total)}</b>
            {label(shown.day, { weekday: "short", day: "numeric", month: "short" })}, {shown.orders} {shown.orders === 1 ? "order" : "orders"}
          </div>
        )}
      </div>
      <div aria-hidden="true" className="ml-11 mt-2 flex text-xs">
        {days.map((d, i) => <span key={d.day} className={`flex-1 text-center tabular-nums ${i % 2 ? "max-sm:invisible" : ""}`}>{label(d.day, { day: "numeric" })}</span>)}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold">Show as a table</summary>
        <table className="mt-3 w-full max-w-md text-left">
          <thead><tr>{["Day", "Orders", "Sales"].map((h) => <th key={h} scope="col" className="border-b border-pine/12 py-1.5">{h}</th>)}</tr></thead>
          <tbody>{days.map((d) => <tr key={d.day}><td className="py-1">{label(d.day, { day: "numeric", month: "short" })}</td><td className="tabular-nums">{d.orders}</td><td className="tabular-nums">{money(d.total)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
