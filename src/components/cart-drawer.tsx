"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { cartCount, closeCart, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { CartLines, CartSummary, FreeShippingBar } from "./cart-parts";
import { Drawer } from "./drawer";
import { Icon } from "./icons";

const quickLinks = [
  { name: "All Products", href: "/shop" },
  { name: "Trending Now", href: "/shop?tag=Trending+Now" },
  { name: "Staff Picks", href: "/shop?tag=Staff+Picks" },
];

export function CartDrawer() {
  const { cart, promo, cartOpen, user } = useStore();
  const count = cartCount(cart);
  const isConsumer = user?.account_type === "consumer";

  return (
    <Drawer
      open={cartOpen}
      onClose={closeCart}
      title="Your cart"
      badge={
        count > 0 ? (
          <span className="inline-flex h-6 items-center rounded-full bg-mint px-2.5 text-xs font-bold tabular-nums text-pine">
            {count} {count === 1 ? "item" : "items"}
          </span>
        ) : null
      }
    >
      {count === 0 ? (
        <div className="flex flex-1 flex-col justify-between px-4 py-6 sm:px-6">
          <div className="my-auto text-center">
            {promo && (
              <div className="mb-5 rounded-2xl border border-leaf/20 bg-mint px-4 py-3 text-left text-xs text-pine-deep sm:text-sm">
                <b className="font-bold">{promo}</b> is ready. It will apply automatically as soon as you add an item.
              </div>
            )}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mb-4 grid size-18 place-items-center rounded-full bg-mint text-leaf shadow-xs"
            >
              <Icon name="basket" className="size-8" />
            </motion.div>
            <h3 className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Your cart is empty</h3>
            <p className="mx-auto mt-1.5 max-w-[30ch] text-sm text-pine/70">
              Add daily vitamins, skincare, or wellness essentials for doorstep delivery.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {quickLinks.map((q) => (
                <Link
                  key={q.href}
                  href={q.href}
                  onClick={closeCart}
                  className="rounded-full border border-pine/15 bg-mist px-3.5 py-1.5 text-xs font-semibold text-pine transition hover:border-pine/35 hover:bg-mint"
                >
                  {q.name}
                </Link>
              ))}
            </div>
            <Link href="/shop" onClick={closeCart} className={`${button.primary} mt-6 w-full sm:w-auto sm:px-8`}>
              Browse all products
            </Link>
          </div>
          <p className="text-center text-xs text-pine/55">Fast local delivery · Pay cash on delivery</p>
        </div>
      ) : (
        <>
          <div className="px-4 pt-3 pb-2 sm:px-6">
            <FreeShippingBar />
          </div>
          <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-2 sm:px-6">
            <CartLines compact onNavigate={closeCart} />
          </div>
          <div className="border-t border-pine/10 bg-mist/75 px-4 py-4 backdrop-blur-md sm:px-6 sm:py-5">
            <CartSummary subtotalOnly />
            <div className="mt-3.5 grid grid-cols-[1fr_1.35fr] gap-2.5 sm:gap-3">
              <Link href="/cart" onClick={closeCart} className={`${button.outline} h-11 border-pine/25 bg-white px-4 text-xs sm:h-12 sm:text-sm`}>
                View Cart
              </Link>
              <Link href="/checkout" onClick={closeCart} className={`${button.buy} h-11 px-4 text-xs font-bold shadow-xs sm:h-12 sm:text-sm`}>
                <span>Checkout</span>
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>
            <p className="mt-2.5 text-center text-[11px] text-pine/60">
              {isConsumer ? "Consumer Portal · Prepaid orders only (No COD)" : "Fast doorstep delivery · Cash on delivery available"}
            </p>
          </div>
        </>
      )}
    </Drawer>
  );
}

export function Toast({ className = "max-sm:right-22" }: { className?: string }) {
  const { toast } = useStore();
  return (
    <div role="status" className={`pointer-events-none fixed inset-x-4 bottom-22 z-40 flex justify-center md:bottom-6 ${className}`}>
      <AnimatePresence mode="wait">
        {toast && (
          <motion.p
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2 rounded-full bg-pine-deep px-5 py-3 text-sm font-medium text-white shadow-lg"
          >
            <span className="size-2 rounded-full bg-[#2fd191]" aria-hidden="true" />
            <span>{toast.text}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
