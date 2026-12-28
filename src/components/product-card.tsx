"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { discountOf, money } from "@/lib/format";
import { addToCart } from "@/lib/store";
import type { Product } from "@/lib/types";
import { button } from "@/lib/ui";
import { BuyNow, WishlistButton } from "./buy-buttons";
import { Rating } from "./icons";
import { ProductImage } from "./product-image";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProductCard({ product: p, index = 0 }: { product: Product; index?: number }) {
  const href = `/product/${p.slug}`;
  const discount = discountOf(p);
  return (
    <motion.li
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.4, delay: (index % 5) * 0.045, ease: EASE }}
      className="group flex h-full min-w-0 flex-col rounded-[10px] border border-pine/8 bg-white p-2.5 shadow-[0_8px_24px_-16px_rgba(2,79,58,0.18)] transition-all duration-300 hover:-translate-y-1.5 hover:border-leaf/25 hover:shadow-[0_22px_44px_-20px_rgba(2,79,58,0.28)] sm:p-3"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-linear-to-b from-mist to-[#eef3f5]">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block size-full">
          <ProductImage
            src={p.image}
            sizes="(min-width: 1440px) 260px, (min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
            className="size-full p-4 transition-transform duration-500 ease-out group-hover:scale-[1.06] sm:p-5"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-amber px-2.5 py-1 text-[0.7rem] font-bold tracking-tight text-pine-deep shadow-xs sm:text-xs">
            <span className="sr-only">Save </span>{discount}%
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-3 sm:px-1.5">
        <p className="truncate text-xs font-medium text-pine/65 sm:text-[0.8125rem]">{p.category.name}</p>
        <div className="mt-1.5"><Rating rating={p.rating} count={p.ratingCount} /></div>
        <h3 className="mt-1.5 min-w-0 text-[0.95rem] font-semibold leading-snug text-pine sm:text-base">
          <Link href={href} title={p.name} className="block truncate underline-offset-4 transition-colors hover:text-leaf hover:underline">
            {p.name}
          </Link>
        </h3>

        <div className="mt-auto pt-3">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-lg font-bold tracking-tight text-leaf sm:text-xl">
              <span className="sr-only">Now </span>{money(p.price)}
            </span>
            {p.was && (
              <s className="text-xs text-pine/45 sm:text-sm">
                <span className="sr-only">Was </span>{money(p.was)}
              </s>
            )}
          </p>

          <div className="mt-3 flex flex-col gap-2">
            <BuyNow
              product={p}
              className="h-9 w-full px-3 text-xs shadow-xs transition-all duration-200 hover:shadow-sm sm:h-10 sm:px-4 sm:text-sm"
            />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={p.stock === 0}
                onClick={() => addToCart(p)}
                aria-label={`Add ${p.name} to cart`}
                className={`${button.outline} h-9 min-w-0 flex-1 px-2.5 text-xs sm:h-10 sm:px-3 sm:text-sm`}
              >
                <span className="truncate">Add to Cart</span>
              </motion.button>
              <WishlistButton
                product={p}
                className="size-9 border border-pine/20 text-pine sm:size-10"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export function ProductGrid({ items, className }: { items: Product[]; className?: string }) {
  return (
    <ul className={className ?? "grid grid-cols-1 gap-3.5 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 lg:gap-5"}>
      {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
    </ul>
  );
}
