"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { money } from "@/lib/format";
import { ADMIN_EASE } from "./motion";

type Day = { day: string; total: number; orders: number };
const label = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** Round the top of the scale up to a tidy number split in four. */
function scale(max: number) {
  const step = Math.max(max / 4, 500);
  const unit = 10 ** Math.floor(Math.log10(step));
  return [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= step)! * 4;
}

const short = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { notation: "compact", maximumFractionDigits: 1 })}`;

export function SalesChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = scale(Math.max(...days.map((d) => d.total), 0));
  const best = days.reduce((a, d, i) => (d.total > days[a].total ? i : a), 0);
  const totalSales = days.reduce((sum, d) => sum + d.total, 0);
  const totalOrders = days.reduce((sum, d) => sum + d.orders, 0);
  const shown = active === null ? null : days[active];

  return (
    <figure>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist/80 px-3.5 py-2.5 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span>
            <span className="text-pine/65">14-day total: </span>
            <b className="tabular-nums text-pine-deep">{money(totalSales)}</b>
          </span>
          <span>
            <span className="text-pine/65">Orders: </span>
            <b className="tabular-nums text-pine-deep">{totalOrders}</b>
          </span>
        </div>
        {days[best] && days[best].total > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-pine">
            <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
            Best: {label(days[best].day, { day: "numeric", month: "short" })} ({money(days[best].total)})
          </span>
        )}
      </div>

      <div className="relative ml-10 h-56 sm:ml-12 sm:h-60" onMouseLeave={() => setActive(null)}>
        {[4, 3, 2, 1, 0].map((n) => (
          <div key={n} aria-hidden="true" className={`absolute inset-x-0 border-t ${n ? "border-dashed border-pine/10" : "border-pine/25"}`} style={{ bottom: `${n * 25}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-[11px] font-medium tabular-nums text-pine/60">{short((top / 4) * n)}</span>
          </div>
        ))}

        <ul className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
          {days.map((d, i) => {
            const pct = top > 0 ? (d.total / top) * 100 : 0;
            const isActive = active === i;
            const isDimmed = active !== null && active !== i;
            return (
              <li key={d.day} className="relative h-full flex-1">
                {/* The whole column is the tap/hover target, not just the bar. */}
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive((prev) => (prev === i ? null : i))}
                  aria-label={`${label(d.day, { day: "numeric", month: "long" })}: ${money(d.total)}, ${d.orders} orders`}
                  className="absolute inset-0 flex items-end justify-center focus-visible:outline-none"
                >
                  <motion.span
                    initial={{ scaleY: 0, opacity: 0.3 }}
                    animate={{ scaleY: 1, opacity: isDimmed ? 0.45 : 1 }}
                    transition={{ duration: 0.45, delay: i * 0.025, ease: ADMIN_EASE }}
                    style={{ height: `${Math.max(pct, d.total > 0 ? 3 : 0)}%`, transformOrigin: "bottom" }}
                    className={`block w-full max-w-7 rounded-t-lg transition-colors duration-200 ${
                      isActive
                        ? "bg-gradient-to-t from-pine to-[#2fd191] shadow-[0_-4px_14px_-2px_rgb(8_127_87/0.4)]"
                        : i === best && d.total > 0
                          ? "bg-gradient-to-t from-pine to-leaf"
                          : "bg-gradient-to-t from-leaf/85 to-leaf"
                    }`}
                  />
                </button>
                {i === best && d.total > 0 && active === null && (
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.3 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 pb-1.5 text-[11px] font-bold text-pine-deep"
                    style={{ bottom: `${pct}%` }}
                  >
                    {short(d.total)}
                  </motion.span>
                )}
              </li>
            );
          })}
        </ul>

        <AnimatePresence>
          {shown && active !== null && (
            <motion.div
              key={shown.day}
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.16, ease: ADMIN_EASE }}
              aria-hidden="true"
              className="pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-xl border border-pine/15 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md"
              style={{
                left: `${((active + 0.5) / days.length) * 100}%`,
                transform: `translateX(${active < 3 ? "-12%" : active > days.length - 4 ? "-88%" : "-50%"})`,
              }}
            >
              <b className="block text-sm tabular-nums text-pine-deep">{money(shown.total)}</b>
              <span className="text-pine/75">
                {label(shown.day, { weekday: "short", day: "numeric", month: "short" })} · {shown.orders} {shown.orders === 1 ? "order" : "orders"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div aria-hidden="true" className="ml-10 mt-2.5 flex gap-1 text-[11px] font-medium text-pine/65 sm:ml-12 sm:gap-1.5">
        {days.map((d, i) => (
          <span key={d.day} className={`flex-1 text-center tabular-nums ${i % 2 ? "max-sm:invisible" : ""}`}>
            {label(d.day, { day: "numeric" })}
          </span>
        ))}
      </div>

      <details className="mt-4 rounded-xl border border-pine/10 bg-mist/50 px-3.5 py-2.5 text-sm">
        <summary className="cursor-pointer font-semibold text-pine select-none">Show daily breakdown table</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full max-w-lg text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-pine/12 text-pine/70">
                {["Day", "Orders", "Sales"].map((h) => (
                  <th key={h} scope="col" className="py-1.5 pr-4 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-pine/8">
              {days.map((d) => (
                <tr key={d.day}>
                  <td className="py-1.5 pr-4">{label(d.day, { day: "numeric", month: "short" })}</td>
                  <td className="py-1.5 pr-4 tabular-nums">{d.orders}</td>
                  <td className="py-1.5 font-medium tabular-nums">{money(d.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
