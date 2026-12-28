"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { productTabs } from "@/lib/links";
import type { Product } from "@/lib/types";
import { FadeIn } from "./motion";
import { ProductGrid } from "./product-card";
import { triggerStoreLoader } from "./store-loader";

export function BestSellers({ products }: { products: Product[] }) {
  const tabs = productTabs.filter((t) => products.some((p) => p.tabs.includes(t)));
  const [tab, setTab] = useState<string>(tabs[0]);
  if (!tabs.length) return null;
  return (
    <section id="best-sellers" aria-labelledby="best-title">
      <FadeIn className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 id="best-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Best Sellers</h2>
        <div role="group" aria-label="Filter best sellers" className="-mx-4 flex max-w-[100vw] gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {tabs.map((t) => {
            const active = t === tab;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (t !== tab) triggerStoreLoader(1200);
                  setTab(t);
                }}
                className="relative h-10 shrink-0 rounded-full border border-pine/60 px-5 text-sm font-medium transition-colors hover:bg-mint aria-pressed:border-pine aria-pressed:text-white"
              >
                {active && (
                  <motion.span
                    layoutId="best-seller-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-pine"
                  />
                )}
                <span className="relative z-10">{t}</span>
              </button>
            );
          })}
        </div>
      </FadeIn>
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProductGrid items={products.filter((p) => p.tabs.includes(tab))} />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
