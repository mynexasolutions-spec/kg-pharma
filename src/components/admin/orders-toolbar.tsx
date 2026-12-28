"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { OrderStatus } from "@/lib/types";
import { ADMIN_EASE } from "./motion";

export type OrderTab = {
  value: string;
  label: string;
  count: number;
};

const statusDot: Record<string, string> = {
  "": "bg-pine",
  received: "bg-amber",
  packed: "bg-[#3b82f6]",
  shipped: "bg-[#0284c7]",
  delivered: "bg-leaf",
  cancelled: "bg-[#64748b]",
};

function tabHref(nextStatus: string, q: string) {
  const sp = new URLSearchParams();
  if (nextStatus) sp.set("status", nextStatus);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `?${qs}` : "/admin/orders";
}

export function OrdersToolbar({
  q,
  status,
  tabs,
}: {
  q: string;
  status: string;
  tabs: OrderTab[];
}) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const row = navRef.current;
    const here = row?.querySelector<HTMLElement>("[aria-current=true]");
    if (row && here) {
      row.scrollTo({ left: here.offsetLeft - (row.clientWidth - here.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [status]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.04, ease: ADMIN_EASE }}
      aria-label="Search and filter orders"
      className="mb-4 rounded-2xl border border-pine/10 bg-white p-3 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_24px_-16px_rgb(2_79_58/0.12)] sm:p-4"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Modern Search Bar */}
        <form role="search" className="flex w-full items-center gap-2 xl:max-w-md">
          {status && <input type="hidden" name="status" value={status} />}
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
              aria-label="Search by order number, customer name, email or phone"
              placeholder="Search order #, name, email or phone..."
              className="h-10.5 w-full rounded-xl border border-pine/15 bg-mist/70 pr-9 pl-10 text-sm text-pine transition placeholder:text-pine/45 focus:border-pine focus:bg-white focus:ring-3 focus:ring-pine/10 focus:outline-none"
            />
            {q && (
              <Link
                href={tabHref(status, "")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-full text-pine/50 transition hover:bg-pine/10 hover:text-pine"
              >
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </Link>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex h-10.5 shrink-0 items-center justify-center rounded-xl bg-pine px-4 text-xs font-semibold text-white shadow-2xs transition hover:bg-pine-deep active:scale-[0.98] sm:px-5 sm:text-sm"
          >
            Search
          </button>
        </form>

        {/* Segmented Status Filter Track */}
        <nav ref={navRef} aria-label="Filter by status" className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-mist/85 p-1 ring-1 ring-pine/8">
          {tabs.map((tab) => {
            const active = tab.value === status;
            const dot = statusDot[(tab.value as OrderStatus | "") ?? ""] ?? "bg-pine";
            return (
              <Link
                key={tab.value || "all"}
                href={tabHref(tab.value, q)}
                aria-current={active ? "true" : undefined}
                className={`relative inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors sm:text-sm ${
                  active ? "text-white" : "text-pine/75 hover:bg-white/70 hover:text-pine-deep"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="orders-status-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-pine shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className={`relative z-10 size-1.5 rounded-full ${active ? "bg-[#2fd191]" : dot}`} aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.5 text-[11px] tabular-nums leading-none ${
                    active ? "bg-white/20 text-white" : "bg-white text-pine/75 ring-1 ring-pine/10"
                  }`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </motion.section>
  );
}
