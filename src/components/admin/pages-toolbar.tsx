"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ADMIN_EASE } from "./motion";

export function PagesToolbar({ q }: { q: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.04, ease: ADMIN_EASE }}
      aria-label="Search pages"
      className="mb-4 rounded-2xl border border-pine/10 bg-white p-3 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_24px_-16px_rgb(2_79_58/0.12)] sm:p-4"
    >
      <form role="search" className="flex w-full max-w-xl items-center gap-2">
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
            aria-label="Search pages by title, URL or introduction"
            placeholder="Search pages by title, URL or intro..."
            className="h-10.5 w-full rounded-xl border border-pine/15 bg-mist/70 pr-9 pl-10 text-sm text-pine transition placeholder:text-pine/45 focus:border-pine focus:bg-white focus:ring-3 focus:ring-pine/10 focus:outline-none"
          />
          {q && (
            <Link
              href="/admin/pages"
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
    </motion.section>
  );
}
