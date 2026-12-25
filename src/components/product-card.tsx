"use client";

import Link from "next/link";
import { discountOf, money } from "@/lib/format";
import { addToCart } from "@/lib/store";
import type { Product } from "@/lib/types";
import { button } from "@/lib/ui";
import { BuyNow, WishlistButton } from "./buy-buttons";
import { Rating } from "./icons";
import { ProductImage } from "./product-image";

export function ProductCard({ product: p }: { product: Product }) {
  const href = `/product/${p.slug}`;
  const discount = discountOf(p);
  return (
    <li className="group flex min-w-0 flex-col">
      <div className="relative rounded-2xl bg-mist">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
          <ProductImage src={p.image} sizes="(min-width: 1440px) 260px, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw" className="w-full p-[7%] transition-transform duration-300 group-hover:scale-[1.03]" />
        </Link>
        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-md bg-amber px-2 py-1 text-xs font-semibold text-pine-deep sm:text-sm">
            <span className="sr-only">Save </span>{discount}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 sm:px-3">
        <p className="text-sm">{p.category.name}</p>
        <div className="mt-1.5"><Rating rating={p.rating} count={p.ratingCount} /></div>
        <h3 className="mt-1 text-pretty text-base leading-snug sm:text-lg sm:leading-snug">
          <Link href={href} className="underline-offset-4 hover:underline">{p.name}</Link>
        </h3>
        <div className="mt-auto">
          <p className="flex flex-wrap items-baseline gap-x-2.5 pt-1.5">
            <span className="text-lg font-bold text-leaf sm:text-xl"><span className="sr-only">Now </span>{money(p.price)}</span>
            {p.was && <s className="text-sm sm:text-base"><span className="sr-only">Was </span>{money(p.was)}</s>}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <BuyNow product={p} className="h-10 w-full px-4" />
            <button type="button" disabled={p.stock === 0} onClick={() => addToCart(p)} aria-label={`Add ${p.name} to cart`} className={`${button.outline} h-10 flex-1 px-3`}>
              Add to Cart
            </button>
            <WishlistButton product={p} className="size-10" />
          </div>
        </div>
      </div>
    </li>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-4">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </ul>
  );
}
