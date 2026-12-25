"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { money } from "@/lib/format";
import { cartCount, requestQuote, setPromo, setQuantity, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { Stepper } from "./buy-buttons";
import { ProductImage } from "./product-image";

/** The latest priced cart, and whether it still matches what is in the cart. */
export function useQuote() {
  const { cart, quote, quoteFailed } = useStore();
  const fresh = !!quote && quote.lines.length === Object.keys(cart).length && quote.lines.every((l) => cart[l.id] === l.quantity);
  return { quote, fresh, failed: quoteFailed, count: cartCount(cart) };
}

export function QuoteProblem() {
  return (
    <p role="alert" className="rounded-xl bg-[#fdecea] px-4 py-3 text-sm text-[#8c1d13]">
      We could not load the latest prices. <button type="button" onClick={() => requestQuote(0)} className="font-semibold underline underline-offset-4">Try again</button>
    </p>
  );
}

export function FreeShippingBar() {
  const { quote } = useQuote();
  if (!quote) return null;
  const left = quote.freeOver - quote.subtotal;
  return (
    <div className="rounded-xl bg-mint px-4 py-3 text-sm">
      {quote.shipping === 0 ? "You have free shipping." : left > 0 ? `Spend over ${money(quote.freeOver)} for free shipping. ${money(left)} to go.` : "Add a little more for free shipping."}
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-pine/15">
        <div className="h-full rounded-full bg-leaf transition-[width]" style={{ width: `${quote.shipping === 0 ? 100 : Math.min(100, (quote.subtotal / Math.max(1, quote.freeOver)) * 100)}%` }} />
      </div>
    </div>
  );
}

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { cart } = useStore();
  const { quote, failed } = useQuote();
  const lines = new Map(quote?.lines.map((l) => [l.id, l]));
  return (
    <>
      {failed && <QuoteProblem />}
      <ul>
        {Object.entries(cart).map(([id, quantity]) => {
          const line = lines.get(id);
          if (!line?.name) return <li key={id} aria-hidden="true" className="my-4 h-20 animate-pulse rounded-xl bg-mist sm:h-24" />;
          const over = quantity > line.available;
          return (
            <li key={id} className="flex items-center gap-4 border-b border-pine/10 py-4 last:border-0">
              <ProductImage src={line.image} sizes="96px" className="size-20 shrink-0 rounded-xl bg-mist p-1 sm:size-24" />
              <div className="min-w-0 flex-1">
                <Link href={`/product/${line.slug}`} onClick={onNavigate} className="leading-snug underline-offset-4 hover:underline">{line.name}</Link>
                {over && <p className="mt-1 text-sm font-semibold text-[#8c1d13]">{line.available ? `Only ${line.available} left. Please lower the quantity.` : "Sold out. Please remove it."}</p>}
                <div className="mt-2 flex items-center justify-between gap-3">
                  <Stepper name={line.name} value={quantity} min={0} max={Math.max(1, line.available)} onChange={(q) => setQuantity(id, q)} />
                  <span className="font-bold tabular-nums">{money((line.price ?? 0) * quantity)}</span>
                </div>
                {over && <button type="button" onClick={() => setQuantity(id, line.available)} className="mt-1 text-sm underline underline-offset-4">{line.available ? `Change to ${line.available}` : "Remove"}</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export const SummaryRow = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex justify-between gap-4"><dt>{label}</dt><dd className="tabular-nums">{children}</dd></div>
);

function PromoCode() {
  const { promo } = useStore();
  const { quote } = useQuote();
  const [code, setCode] = useState("");
  if (promo)
    return (
      <div className="mb-3 text-sm">
        <p className="flex justify-between gap-3">
          <span>Code <b>{promo}</b>{quote?.promoPercent ? ` (${quote.promoPercent}% off)` : ""}</span>
          <button type="button" onClick={() => { setPromo(""); setCode(""); }} aria-label={`Remove ${promo}`} className="underline underline-offset-4">Remove</button>
        </p>
        {quote?.promoError && <p role="alert" className="mt-1 font-medium text-[#8c1d13]">{quote.promoError}</p>}
      </div>
    );
  // Not a form of its own: at checkout it sits inside the order form.
  return (
    <div className="mb-4 flex gap-2">
      <input
        aria-label="Promo code"
        placeholder="Promo code"
        value={code}
        maxLength={30}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (code.trim()) setPromo(code);
        }}
        className="h-11 min-w-0 flex-1 rounded-full border border-pine/40 bg-white px-4 text-base uppercase placeholder:normal-case"
      />
      <button type="button" disabled={!code.trim()} onClick={() => setPromo(code)} className={`${button.outline} h-11 px-5`}>Apply</button>
    </div>
  );
}

export function CartSummary({ city }: { city?: string }) {
  const { quote, fresh } = useQuote();
  return (
    <>
      <PromoCode />
      {quote ? (
        <div className={`transition-opacity ${fresh ? "" : "opacity-50"}`} aria-busy={!fresh}>
          <dl className="space-y-2 text-sm">
            <SummaryRow label="Subtotal">{money(quote.subtotal)}</SummaryRow>
            {quote.discount > 0 && <SummaryRow label="Discount">−{money(quote.discount)}</SummaryRow>}
            <SummaryRow label={city ? `Shipping to ${city}` : "Shipping"}>{quote.shipping ? money(quote.shipping) : "Free"}</SummaryRow>
          </dl>
          <p className="mt-3 flex justify-between text-lg font-bold"><span>Total</span><span className="tabular-nums">{money(quote.total)}</span></p>
        </div>
      ) : (
        <div aria-hidden="true" className="h-24 animate-pulse rounded-xl bg-pine/5" />
      )}
    </>
  );
}

/** Shared message for empty cart, wishlist and order states. */
export function EmptyState({ title, text, href = "/shop", action = "Browse all products" }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-mint px-6 py-12 text-center">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="mt-2">{text}</p>
      <Link href={href} className={`${button.primary} mt-6`}>{action}</Link>
    </div>
  );
}

export const Loading = () => <p role="status" className="py-16 text-center">Loading…</p>;
