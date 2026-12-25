"use client";

import { useState } from "react";
import { productTabs } from "@/lib/links";
import type { Product } from "@/lib/types";
import { ProductGrid } from "./product-card";

export function BestSellers({ products }: { products: Product[] }) {
  const tabs = productTabs.filter((t) => products.some((p) => p.tabs.includes(t)));
  const [tab, setTab] = useState<string>(tabs[0]);
  if (!tabs.length) return null;
  return (
    <section id="best-sellers" aria-labelledby="best-title">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 id="best-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Best Sellers</h2>
        <div role="group" aria-label="Filter best sellers" className="-mx-4 flex max-w-[100vw] gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {tabs.map((t) => (
            <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)} className="h-10 shrink-0 rounded-full border border-pine/60 px-5 text-sm font-medium transition-colors hover:bg-mint aria-pressed:border-pine aria-pressed:bg-pine aria-pressed:text-white">
              {t}
            </button>
          ))}
        </div>
      </div>
      <ProductGrid items={products.filter((p) => p.tabs.includes(tab))} />
    </section>
  );
}
