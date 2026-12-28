"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { addToCart, ensureInCart, toggleWishlist, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { Icon } from "./icons";

export function BuyNow({ product, quantity = 1, className = "" }: { product: Product; quantity?: number; className?: string }) {
  const router = useRouter();
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      disabled={product.stock === 0}
      onClick={() => {
        ensureInCart(product.id, quantity);
        router.push("/checkout");
      }}
      aria-label={`Buy ${product.name} now`}
      className={`${button.buy} ${className}`}
    >
      {product.stock === 0 ? "Sold Out" : "Buy Now"}
    </motion.button>
  );
}

export function WishlistButton({ product, className = "" }: { product: Product; className?: string }) {
  const saved = useStore().wishlist.includes(product.id);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={() => toggleWishlist(product.id)}
      aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`}
      className={`grid shrink-0 place-items-center rounded-full transition-colors duration-200 hover:bg-mint aria-pressed:border-amber/60 aria-pressed:bg-cream aria-pressed:text-amber ${className}`}
    >
      <Icon name="heart" className="size-[1.125rem] transition-transform duration-200" fill={saved ? "currentColor" : "none"} />
    </motion.button>
  );
}

export function Stepper({
  name,
  value,
  onChange,
  min = 1,
  max = 99,
  compact = false,
}: {
  name: string;
  value: number;
  onChange: (value: number) => void;
  min?: 0 | 1;
  max?: number;
  compact?: boolean;
}) {
  const step = `grid place-items-center rounded-full transition hover:bg-mint active:scale-90 disabled:opacity-40 ${
    compact ? "size-8" : "size-10"
  }`;
  const removes = min === 0 && value === 1;
  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className="flex w-fit items-center rounded-full border border-pine/20 bg-white shadow-2xs"
    >
      <button type="button" className={step} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={removes ? `Remove ${name}` : `One fewer ${name}`}>
        <Icon name={removes ? "close" : "minus"} width={compact ? 14 : 16} height={compact ? 14 : 16} />
      </button>
      <span className={`text-center font-semibold tabular-nums text-pine-deep ${compact ? "min-w-5 text-xs sm:text-sm" : "min-w-6 text-sm"}`}>
        {value}
      </span>
      <button type="button" className={step} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`One more ${name}`}>
        <Icon name="plus" width={compact ? 14 : 16} height={compact ? 14 : 16} />
      </button>
    </div>
  );
}

/** Quantity, add, buy and save controls for the product page. */
export function PurchasePanel({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2.5">
      <div className="flex items-center justify-between gap-2.5 sm:shrink-0">
        <Stepper name={product.name} value={quantity} max={Math.max(1, Math.min(99, product.stock))} onChange={setQuantity} />
        <WishlistButton product={product} className="size-11 border border-pine/20 bg-white" />
      </div>
      <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:flex sm:min-w-0 sm:flex-1 sm:items-center sm:gap-2.5">
        <motion.button
          type="button"
          whileTap={product.stock === 0 ? undefined : { scale: 0.97 }}
          disabled={product.stock === 0}
          onClick={() => addToCart(product, quantity)}
          aria-label={`Add ${product.name} to cart`}
          className={`${button.outline} h-12 w-full border-pine/30 bg-white px-4 sm:flex-1`}
        >
          <Icon name="basket" className="size-4 shrink-0" />
          <span>Add to Cart</span>
        </motion.button>
        <BuyNow product={product} quantity={quantity} className="h-12 w-full px-4 shadow-xs sm:flex-1" />
      </div>
    </div>
  );
}
