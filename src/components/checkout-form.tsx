"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { placeOrder } from "@/lib/actions/shop";
import { money } from "@/lib/format";
import { cartItems, orderPlaced, requestQuote, setCity, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { CartSummary, EmptyState, FreeShippingBar, Loading, QuoteProblem, useQuote } from "./cart-parts";
import { Field, fieldClass, phoneProps } from "./field";
import { FormMessage } from "./form-message";
import { Icon } from "./icons";
import { ProductImage } from "./product-image";

const EASE = [0.22, 1, 0.36, 1] as const;

function SvgIcon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const icons = {
  user: <SvgIcon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0" />,
  phone: <SvgIcon d="M6.5 3.5h3l1.5 4.5-2.2 1.6a12 12 0 0 0 5.6 5.6l1.6-2.2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />,
  mail: <SvgIcon d="M4 6h16v12H4zm0 .5 8 6.5 8-6.5" />,
  pin: <SvgIcon d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  note: <SvgIcon d="M6 4h9l4 4v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5.5A1.5 1.5 0 0 1 6 4Zm8 0v4h4M8.5 12h7M8.5 16h4.5" />,
};

export function CheckoutForm({
  cities,
  upiId = "",
  paymentNote = "",
  supportPhone = "",
}: {
  cities: string[];
  upiId?: string;
  paymentNote?: string;
  supportPhone?: string;
}) {
  const { ready, user, city: savedCity, cart, promo } = useStore();
  const { quote, fresh, failed, count } = useQuote();
  const [done, setDone] = useState(false);
  // One key per order: pressing the button twice, or retrying, cannot create two orders.
  const key = useRef("");
  const { pending, result, onSubmit } = useSubmit(
    async (form) => {
      key.current ||= crypto.randomUUID();
      const answer = await placeOrder(form, { key: key.current, items: cartItems(cart), promo, expected: quote?.total ?? 0 });
      if (answer.error) requestQuote(0);
      return answer;
    },
    () => {
      key.current = "";
      setDone(true);
      orderPlaced();
    },
  );
  // Next.js keeps visited pages alive while hidden, so reset for the next order when leaving.
  useEffect(() => () => setDone(false), []);

  if (!ready || user === undefined || done) return <Loading />;
  if (count === 0) return <EmptyState title="Nothing to check out" text="Your cart is empty. Add a product first." />;

  const city = [savedCity, user?.city].find((c) => c && cities.includes(c)) ?? cities[0];
  const isConsumer = user?.account_type === "consumer";
  const consumerBlocked = isConsumer && !user?.consumer_approved;

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      method="post"
      onSubmit={onSubmit}
      className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8"
    >
      {consumerBlocked && (
        <div
          role="alert"
          className="rounded-3xl border border-amber/40 bg-cream p-5 text-sm text-[#78350f] lg:col-span-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <b className="block text-base font-bold">Consumer Registration Pending Approval</b>
              <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                Your MY WORK consumer account has not been approved by the admin yet. You can place Prepaid orders as soon as your registration is approved.
              </p>
            </div>
            <Link href="/my-work" className={`${button.primary} h-10 px-5 text-xs sm:text-sm`}>
              View MY WORK Status
            </Link>
          </div>
        </div>
      )}

      {/* Left: Contact, Delivery, Payment Steps */}
      <div className="space-y-5 lg:col-span-7 xl:col-span-8">
        {/* Step 1: Contact */}
        <fieldset className="rounded-3xl border border-pine/10 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pine/8 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pine text-xs font-bold text-white">
                1
              </span>
              <legend className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Contact details</legend>
            </div>
            {!user && (
              <p className="text-xs text-pine/70 sm:text-sm">
                Have an account?{" "}
                <Link href="/login?next=/checkout" className="font-semibold text-leaf underline underline-offset-4">
                  Sign in →
                </Link>
              </p>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="name" required maxLength={100} autoComplete="name" placeholder="Your full name" icon={icons.user} defaultValue={user?.name} />
            <Field label="Phone" name="phone" required placeholder="+880 1XXX-XXXXXX" icon={icons.phone} {...phoneProps} defaultValue={user?.phone} />
            <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" icon={icons.mail} defaultValue={user?.email} className="sm:col-span-2" />
          </div>
        </fieldset>

        {/* Step 2: Delivery Address */}
        <fieldset className="rounded-3xl border border-pine/10 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04)] sm:p-6">
          <div className="flex items-center gap-3 border-b border-pine/8 pb-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pine text-xs font-bold text-white">
              2
            </span>
            <legend className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Delivery address</legend>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label="Street address"
              name="street"
              required
              minLength={3}
              maxLength={300}
              autoComplete="street-address"
              placeholder="House, road, block or apartment"
              icon={icons.pin}
              defaultValue={user?.street}
              className="sm:col-span-2"
            />
            <label className="block text-sm font-semibold text-pine-deep">
              City
              <select name="city" value={city} onChange={(e) => setCity(e.target.value)} className={fieldClass}>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <Field
              label="Delivery note"
              name="note"
              maxLength={500}
              defaultValue={user?.note}
              placeholder="Gate code, landmark…"
              icon={icons.note}
            />
          </div>
        </fieldset>

        {/* Step 3: Payment */}
        <section aria-labelledby="payment-title" className="rounded-3xl border border-pine/10 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pine/8 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pine text-xs font-bold text-white">
                3
              </span>
              <h2 id="payment-title" className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">
                Payment method
              </h2>
            </div>
            {isConsumer && (
              <span className="rounded-full bg-[#fff4de] px-3 py-1 text-xs font-bold text-[#854d0e]">
                COD Not Available · Prepaid Only
              </span>
            )}
          </div>

          {isConsumer ? (
            <div className="mt-4 space-y-4">
              <input type="hidden" name="payment_method" value="prepaid" />
              <div className="flex items-start justify-between gap-4 rounded-2xl border-2 border-pine bg-mint/70 p-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pine text-white" aria-hidden="true">
                    <Icon name="check" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <b className="block text-sm font-bold text-pine-deep sm:text-base">Prepaid Payment Only (Consumer Portal)</b>
                    <p className="mt-0.5 text-xs leading-relaxed text-pine/80 sm:text-sm">
                      Cash on delivery is disabled for Consumer Portal orders. Pay via UPI / Online transfer and enter your Transaction / UTR Reference below.
                    </p>
                    {(upiId || paymentNote || supportPhone) && (
                      <div className="mt-2.5 rounded-xl border border-pine/15 bg-white p-3 text-xs text-pine-deep sm:text-sm">
                        {upiId && (
                          <p>
                            <b>UPI ID:</b> <span className="font-mono font-bold text-leaf">{upiId}</span>
                          </p>
                        )}
                        {paymentNote && <p className="mt-1 text-pine/80">{paymentNote}</p>}
                        {!upiId && supportPhone && (
                          <p>
                            Pay online and confirm on <b>{supportPhone}</b> before submitting.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <span className="hidden shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-pine sm:inline-block">
                  Prepaid
                </span>
              </div>

              <Field
                label="Prepaid Payment / UTR / Transaction Reference No."
                name="payment_ref"
                required
                minLength={4}
                maxLength={100}
                placeholder="Enter UPI / UTR / Transaction ID"
                hint="Required for Consumer Portal prepaid orders."
              />
            </div>
          ) : (
            <>
              <input type="hidden" name="payment_method" value="cod" />
              <input type="hidden" name="payment_ref" value="" />
              <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border-2 border-pine bg-mint/70 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pine text-white" aria-hidden="true">
                    <Icon name="check" className="size-5" />
                  </span>
                  <div>
                    <b className="block text-sm font-bold text-pine-deep sm:text-base">Cash on delivery</b>
                    <span className="text-xs text-pine/75 sm:text-sm">Pay when your order arrives at your doorstep.</span>
                  </div>
                </div>
                <span className="hidden rounded-full bg-white px-3 py-1 text-xs font-bold text-pine sm:inline-block">
                  Selected
                </span>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Right: Sticky Order Summary */}
      <section
        aria-label="Order summary"
        className="rounded-3xl border border-pine/12 bg-white p-5 shadow-[0_14px_40px_-24px_rgba(1,60,44,0.25)] sm:p-6 lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4"
      >
        <div className="flex items-center justify-between gap-3 border-b border-pine/8 pb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">Your order</h2>
            <span className="inline-flex h-6 items-center rounded-full bg-mint px-2.5 text-xs font-bold tabular-nums text-pine">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <Link href="/cart" className="text-xs font-semibold text-leaf underline-offset-4 hover:underline">
            Edit cart
          </Link>
        </div>

        <ul className="my-3 max-h-64 divide-y divide-pine/8 overflow-y-auto pr-1">
          {quote?.lines.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-2.5 text-sm">
              <ProductImage src={l.image} sizes="56px" className="size-13 shrink-0 rounded-xl border border-pine/10 bg-mist p-0.5" />
              <div className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-pine-deep">{l.name}</span>
                <span className="mt-0.5 inline-flex rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold text-pine">
                  Qty {l.quantity}
                </span>
              </div>
              <b className="shrink-0 tabular-nums text-pine-deep">{money((l.price ?? 0) * l.quantity)}</b>
            </li>
          ))}
        </ul>

        {failed && <QuoteProblem />}

        <div className="mb-4">
          <FreeShippingBar />
        </div>

        <div className="rounded-2xl bg-mist/70 p-4">
          <CartSummary city={city} />
        </div>

        {quote && fresh && !quote.ok && (
          <p role="alert" className="mt-4 rounded-xl bg-[#fdecea] px-4 py-3 text-xs font-medium text-[#8c1d13] sm:text-sm">
            Some items are not available in that quantity.{" "}
            <Link href="/cart" className="font-bold underline underline-offset-4">
              Update your cart
            </Link>
          </p>
        )}

        <FormMessage result={result} className="mt-4" />

        <motion.button
          type="submit"
          disabled={pending || consumerBlocked || !fresh || !quote?.ok || !!quote.promoError}
          whileTap={pending ? undefined : { scale: 0.985 }}
          className={`${button.buy} mt-4 h-13 w-full text-base font-bold shadow-xs`}
        >
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <span className="size-4 animate-spin rounded-full border-2 border-pine-deep border-t-transparent" aria-hidden="true" />
              <span>Placing Order…</span>
            </span>
          ) : consumerBlocked ? (
            <span>Awaiting Admin Approval</span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span>{isConsumer ? "Place Prepaid Order" : "Place Order"}</span>
              {quote && <span className="tabular-nums">· {money(quote.total)}</span>}
              <Icon name="arrow" className="size-4" />
            </span>
          )}
        </motion.button>

        <p className="mt-3 text-center text-xs text-pine/65">
          By ordering you accept our{" "}
          <Link href="/terms" className="font-semibold text-pine underline underline-offset-4">
            terms
          </Link>
          .
        </p>
      </section>
    </motion.form>
  );
}
