"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { button } from "@/lib/ui";
import { CartLines, CartSummary, EmptyState, FreeShippingBar, Loading, useQuote } from "./cart-parts";
import { ProductGrid } from "./product-card";

export function CartView() {
  const { ready } = useStore();
  const { count } = useQuote();
  if (!ready) return <Loading />;
  if (count === 0) return <EmptyState title="Your cart is empty" text="Add a few essentials and they will show up here." />;
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
      <section aria-label="Items"><CartLines /></section>
      <section aria-label="Order summary" className="rounded-3xl bg-mist p-6">
        <h2 className="mb-4 text-xl font-bold tracking-tight">Order summary</h2>
        <CartSummary />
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
  return items.length ? <ProductGrid items={items} /> : <EmptyState title="Nothing saved yet" text="Tap the heart on any product to keep it here." />;
}
