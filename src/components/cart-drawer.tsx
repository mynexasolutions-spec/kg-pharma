"use client";

import Link from "next/link";
import { cartCount, closeCart, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { CartLines, CartSummary, FreeShippingBar } from "./cart-parts";
import { Drawer } from "./drawer";

export function CartDrawer() {
  const { cart, promo, cartOpen } = useStore();
  return (
    <Drawer open={cartOpen} onClose={closeCart} title="Your cart">
      {cartCount(cart) === 0 ? (
        <div className="flex-1 px-6">
          {promo && <p className="mb-4 rounded-xl bg-mint px-4 py-3 text-sm">{promo} is ready. It will be applied as soon as you add something.</p>}
          <p>Your cart is empty.</p>
          <Link href="/shop" onClick={closeCart} className={`${button.primary} mt-4`}>Browse all products</Link>
        </div>
      ) : (
        <>
          <div className="px-6"><FreeShippingBar /></div>
          <div className="flex-1 overflow-y-auto px-6 py-2"><CartLines onNavigate={closeCart} /></div>
          <div className="border-t border-pine/10 px-6 py-5">
            <CartSummary />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={closeCart} className={`${button.outline} h-12`}>View Cart</Link>
              <Link href="/checkout" onClick={closeCart} className={button.primary}>Checkout</Link>
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}

export function Toast({ className = "max-sm:right-22" }: { className?: string }) {
  const { toast } = useStore();
  return (
    <div role="status" className={`pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center ${className}`}>
      {toast && <p key={toast.id} className="flex items-center gap-2 rounded-3xl bg-pine-deep px-5 py-3 text-sm font-medium text-white shadow-lg">{toast.text}</p>}
    </div>
  );
}
