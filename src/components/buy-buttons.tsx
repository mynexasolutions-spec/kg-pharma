"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { addToCart, ensureInCart, toggleWishlist, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { Icon } from "./icons";

export function BuyNow({ product, quantity = 1, className = "" }: { product: Product; quantity?: number; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={product.stock === 0}
      onClick={() => {
        ensureInCart(product.id, quantity);
        router.push("/checkout");
      }}
      aria-label={`Buy ${product.name} now`}
      className={`${button.buy} ${className}`}
    >
      {product.stock === 0 ? "Sold Out" : "Buy Now"}
    </button>
  );
}

export function WishlistButton({ product, className = "" }: { product: Product; className?: string }) {
  const saved = useStore().wishlist.includes(product.id);
  return (
    <button type="button" onClick={() => toggleWishlist(product.id)} aria-pressed={saved} aria-label={`Save ${product.name} to wishlist`} className={`grid shrink-0 place-items-center rounded-full hover:bg-mint ${className}`}>
      <Icon name="heart" fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function Stepper({ name, value, onChange, min = 1, max = 99 }: { name: string; value: number; onChange: (value: number) => void; min?: 0 | 1; max?: number }) {
  const step = "grid size-10 place-items-center rounded-full hover:bg-mint disabled:opacity-40";
  const removes = min === 0 && value === 1;
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="flex w-fit items-center rounded-full border border-pine/30">
      <button type="button" className={step} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={removes ? `Remove ${name}` : `One fewer ${name}`}><Icon name={removes ? "close" : "minus"} width={16} height={16} /></button>
      <span className="min-w-6 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button type="button" className={step} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`One more ${name}`}><Icon name="plus" width={16} height={16} /></button>
    </div>
  );
}

/** Quantity, add, buy and save controls for the product page. */
export function PurchasePanel({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <Stepper name={product.name} value={quantity} max={Math.max(1, Math.min(99, product.stock))} onChange={setQuantity} />
      <WishlistButton product={product} className="size-11 border border-pine/30" />
      <div className="flex w-full gap-3 sm:max-w-md">
        <button type="button" disabled={product.stock === 0} onClick={() => addToCart(product, quantity)} aria-label={`Add ${product.name} to cart`} className={`${button.outline} h-13 flex-1`}>Add to Cart</button>
        <BuyNow product={product} quantity={quantity} className="h-13 flex-1" />
      </div>
    </div>
  );
}
