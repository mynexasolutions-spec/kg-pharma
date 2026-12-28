"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { money } from "@/lib/format";
import { cartCount, requestQuote, setPromo, setQuantity, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { Stepper } from "./buy-buttons";
import { Icon } from "./icons";
import { ProductImage } from "./product-image";

const EASE = [0.22, 1, 0.36, 1] as const;

/** The latest priced cart, and whether it still matches what is in the cart. */
export function useQuote() {
  const { cart, quote, quoteFailed } = useStore();
  const fresh = !!quote && quote.lines.length === Object.keys(cart).length && quote.lines.every((l) => cart[l.id] === l.quantity);
  return { quote, fresh, failed: quoteFailed, count: cartCount(cart) };
}

export function QuoteProblem() {
  return (
    <p role="alert" className="mb-3 rounded-2xl border border-[#8c1d13]/15 bg-[#fdecea] px-4 py-3 text-xs font-medium text-[#8c1d13] sm:text-sm">
      We could not load the latest prices.{" "}
      <button type="button" onClick={() => requestQuote(0)} className="font-bold underline underline-offset-4">
        Try again
      </button>
    </p>
  );
}

export function FreeShippingBar() {
  const { quote } = useQuote();
  if (!quote) return null;
  const left = quote.freeOver - quote.subtotal;
  const unlocked = quote.shipping === 0;
  const pct = unlocked ? 100 : Math.min(100, (quote.subtotal / Math.max(1, quote.freeOver)) * 100);

  return (
    <div className="rounded-2xl border border-leaf/15 bg-gradient-to-r from-mint to-[#f6fff8] px-3.5 py-3 text-xs sm:px-4 sm:text-sm">
      <div className="flex items-center gap-2 font-medium text-pine-deep">
        <span
          className={`grid size-5 shrink-0 place-items-center rounded-full ${
            unlocked ? "bg-leaf text-white" : "bg-pine/10 text-pine"
          }`}
          aria-hidden="true"
        >
          <Icon name={unlocked ? "check" : "basket"} className="size-3" />
        </span>
        <span className="min-w-0 flex-1 leading-snug">
          {unlocked ? (
            <b className="font-semibold text-leaf">Free doorstep delivery unlocked!</b>
          ) : left > 0 ? (
            <>
              Add <b className="tabular-nums text-pine-deep">{money(left)}</b> more for free delivery
            </>
          ) : (
            "Add a little more for free delivery."
          )}
        </span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-pine/12">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: EASE }}
          className={`h-full rounded-full ${unlocked ? "bg-gradient-to-r from-leaf to-[#2fd191]" : "bg-leaf"}`}
        />
      </div>
    </div>
  );
}

export function CartLines({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const { cart } = useStore();
  const { quote, failed } = useQuote();
  const lines = new Map(quote?.lines.map((l) => [l.id, l]));

  return (
    <>
      {failed && <QuoteProblem />}
      <ul className={compact ? "space-y-2.5" : "divide-y divide-pine/10"}>
        <AnimatePresence initial={false}>
          {Object.entries(cart).map(([id, quantity]) => {
            const line = lines.get(id);
            if (!line?.name) {
              return (
                <motion.li
                  key={id}
                  layout
                  aria-hidden="true"
                  className="h-22 animate-pulse rounded-2xl bg-mist sm:h-24"
                />
              );
            }
            const over = quantity > line.available;
            return (
              <motion.li
                key={id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 24, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                transition={{ duration: 0.24, ease: EASE }}
                className={
                  compact
                    ? "group flex items-start gap-3 rounded-2xl border border-pine/10 bg-white p-3 shadow-[0_1px_2px_rgb(2_79_58/0.03)] transition-colors hover:border-pine/20"
                    : "flex items-center gap-4 py-4"
                }
              >
                <Link
                  href={`/product/${line.slug}`}
                  onClick={onNavigate}
                  className={`shrink-0 overflow-hidden rounded-xl border border-pine/8 bg-mist p-1 transition hover:border-pine/25 ${
                    compact ? "size-18 sm:size-20" : "size-20 sm:size-24"
                  }`}
                >
                  <ProductImage src={line.image} sizes="96px" className="size-full" />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${line.slug}`}
                        onClick={onNavigate}
                        className="line-clamp-2 text-sm font-semibold leading-snug text-pine-deep underline-offset-4 hover:underline"
                      >
                        {line.name}
                      </Link>
                      {line.price !== null && (
                        <span className="mt-0.5 block text-xs tabular-nums text-pine/60">
                          {money(line.price)} each
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuantity(id, 0)}
                      aria-label={`Remove ${line.name}`}
                      className="grid size-7 shrink-0 place-items-center rounded-full text-pine/45 transition hover:bg-[#fdecea] hover:text-[#8c1d13]"
                    >
                      <Icon name="close" className="size-3.5" />
                    </button>
                  </div>

                  {over && (
                    <p className="mt-1 text-xs font-semibold text-[#8c1d13]">
                      {line.available ? `Only ${line.available} left. Please lower quantity.` : "Sold out. Please remove."}
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <Stepper
                      name={line.name}
                      value={quantity}
                      min={0}
                      max={Math.max(1, line.available)}
                      compact={compact}
                      onChange={(q) => setQuantity(id, q)}
                    />
                    <span className="text-sm font-bold tabular-nums text-pine-deep sm:text-base">
                      {money((line.price ?? 0) * quantity)}
                    </span>
                  </div>

                  {over && (
                    <button
                      type="button"
                      onClick={() => setQuantity(id, line.available)}
                      className="mt-1.5 text-xs font-semibold text-[#8c1d13] underline underline-offset-4"
                    >
                      {line.available ? `Adjust to ${line.available}` : "Remove item"}
                    </button>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </>
  );
}

export const SummaryRow = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex justify-between gap-4">
    <dt className="text-pine/75">{label}</dt>
    <dd className="font-medium tabular-nums text-pine-deep">{children}</dd>
  </div>
);

function PromoCode() {
  const { promo } = useStore();
  const { quote } = useQuote();
  const [code, setCode] = useState("");
  if (promo)
    return (
      <div className="mb-3 rounded-xl border border-leaf/20 bg-mint/70 px-3 py-2 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
            <span>
              Code <b className="font-bold text-pine-deep">{promo}</b>
              {quote?.promoPercent ? <span className="ml-1 font-semibold text-leaf">({quote.promoPercent}% off)</span> : ""}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              setPromo("");
              setCode("");
            }}
            aria-label={`Remove ${promo}`}
            className="font-semibold text-pine/75 underline underline-offset-4 hover:text-[#8c1d13]"
          >
            Remove
          </button>
        </div>
        {quote?.promoError && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-[#8c1d13]">
            {quote.promoError}
          </p>
        )}
      </div>
    );
  // Not a form of its own: at checkout it sits inside the order form.
  return (
    <div className="mb-3.5 flex gap-2">
      <input
        aria-label="Promo code"
        placeholder="Have a promo code?"
        value={code}
        maxLength={30}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (code.trim()) setPromo(code);
        }}
        className="h-10 min-w-0 flex-1 rounded-full border border-pine/20 bg-white px-4 text-sm uppercase text-pine transition placeholder:normal-case placeholder:text-pine/45 focus:border-pine focus:ring-2 focus:ring-pine/10 focus:outline-none sm:h-11"
      />
      <button
        type="button"
        disabled={!code.trim()}
        onClick={() => setPromo(code)}
        className={`${button.outline} h-10 shrink-0 border-pine/25 bg-white px-4 text-xs sm:h-11 sm:px-5 sm:text-sm`}
      >
        Apply
      </button>
    </div>
  );
}

export function CartSummary({ city, subtotalOnly = false }: { city?: string; subtotalOnly?: boolean }) {
  const { quote, fresh } = useQuote();
  if (subtotalOnly) {
    return quote ? (
      <div className={`flex items-baseline justify-between transition-opacity ${fresh ? "" : "opacity-50"}`} aria-busy={!fresh}>
        <span className="text-sm font-bold text-pine-deep sm:text-base">Subtotal</span>
        <span className="text-lg font-bold tabular-nums text-pine-deep sm:text-xl">{money(quote.subtotal)}</span>
      </div>
    ) : (
      <div aria-hidden="true" className="h-7 animate-pulse rounded-xl bg-pine/5" />
    );
  }
  return (
    <>
      <PromoCode />
      {quote ? (
        <div className={`transition-opacity ${fresh ? "" : "opacity-50"}`} aria-busy={!fresh}>
          <dl className="space-y-1.5 text-xs sm:text-sm">
            <SummaryRow label="Subtotal">{money(quote.subtotal)}</SummaryRow>
            {quote.discount > 0 && (
              <SummaryRow label="Discount">
                <span className="font-semibold text-leaf">−{money(quote.discount)}</span>
              </SummaryRow>
            )}
            <SummaryRow label={city ? `Shipping to ${city}` : "Shipping"}>
              {quote.shipping ? money(quote.shipping) : <span className="font-semibold text-leaf">Free</span>}
            </SummaryRow>
          </dl>
          <div className="mt-2.5 flex items-baseline justify-between border-t border-pine/10 pt-2.5">
            <span className="text-sm font-bold text-pine-deep sm:text-base">Total</span>
            <span className="text-lg font-bold tabular-nums text-pine-deep sm:text-xl">{money(quote.total)}</span>
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="h-20 animate-pulse rounded-xl bg-pine/5" />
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
      <Link href={href} className={`${button.primary} mt-6`}>
        {action}
      </Link>
    </div>
  );
}

export const Loading = () => <p role="status" className="py-16 text-center">Loading…</p>;
