"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { addToCart, notify, useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { button } from "@/lib/ui";
import { CartLines, CartSummary, EmptyState, FreeShippingBar, Loading, useQuote } from "./cart-parts";
import { Icon } from "./icons";
import { ProductGrid } from "./product-card";

const EASE = [0.22, 1, 0.36, 1] as const;

export function CartView() {
  const { ready } = useStore();
  const { count } = useQuote();
  if (!ready) return <Loading />;
  if (count === 0) return <EmptyState title="Your cart is empty" text="Add a few essentials and they will show up here." />;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem] lg:gap-10">
      <section aria-label="Items"><CartLines /></section>
      <section aria-label="Order summary" className="rounded-3xl border border-pine/10 bg-mist p-5 sm:p-6">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-pine-deep">Order summary</h2>
        <CartSummary subtotalOnly />
        <div className="mt-5"><FreeShippingBar /></div>
        <Link href="/checkout" className={`${button.buy} mt-5 h-13 w-full text-base`}>Go to Checkout</Link>
        <Link href="/shop" className="mt-3 block py-2 text-center text-sm font-semibold underline-offset-4 hover:underline">Continue shopping</Link>
      </section>
    </div>
  );
}

export function WishlistView({ products }: { products: Product[] }) {
  const { ready, wishlist } = useStore();
  if (!ready) return <Loading />;
  const items = products.filter((p) => wishlist.includes(p.id));
  const inStockItems = items.filter((p) => p.stock > 0);

  if (!items.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE }}
        className="mx-auto max-w-md rounded-3xl border border-leaf/15 bg-gradient-to-b from-mint to-white px-6 py-12 text-center shadow-xs"
      >
        <span className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-white text-leaf shadow-xs ring-1 ring-pine/10">
          <Icon name="heart" className="size-7" />
        </span>
        <h2 className="text-2xl font-bold tracking-tight text-pine-deep">Nothing saved yet</h2>
        <p className="mt-2 text-sm leading-relaxed text-pine/75">
          Tap the heart icon on any vitamin, skincare or wellness item to save it for later.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className={`${button.primary} w-full sm:w-auto`}>
            Browse all products
          </Link>
          <Link href="/shop?tag=Trending+Now" className={`${button.outline} h-12 w-full px-6 sm:w-auto`}>
            Trending Now
          </Link>
        </div>
      </motion.div>
    );
  }

  const addAll = () => {
    for (const item of inStockItems) addToCart(item, 1);
    notify(`Added ${inStockItems.length} ${inStockItems.length === 1 ? "item" : "items"} to your cart`);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE }}
        className="flex flex-col justify-between gap-3 rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04)] sm:flex-row sm:items-center sm:px-5"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-mint text-leaf">
            <Icon name="heart" className="size-4.5" fill="currentColor" />
          </span>
          <div>
            <p className="text-sm font-bold text-pine-deep">
              {items.length} {items.length === 1 ? "saved item" : "saved items"}
            </p>
            <p className="text-xs text-pine/65">
              {inStockItems.length === items.length
                ? "All saved items are currently in stock"
                : `${inStockItems.length} of ${items.length} available in stock`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {inStockItems.length > 0 && (
            <button
              type="button"
              onClick={addAll}
              className={`${button.primary} h-10.5 w-full px-5 text-xs sm:w-auto sm:text-sm`}
            >
              <Icon name="basket" className="size-4" />
              <span>Add All to Cart ({inStockItems.length})</span>
            </button>
          )}
          <Link
            href="/shop"
            className={`${button.outline} h-10.5 w-full border-pine/25 px-4 text-xs sm:w-auto sm:text-sm`}
          >
            Continue Shopping
          </Link>
        </div>
      </motion.div>

      <ProductGrid items={items} />
    </div>
  );
}
