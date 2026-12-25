"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { placeOrder } from "@/lib/actions/shop";
import { money } from "@/lib/format";
import { cartItems, orderPlaced, requestQuote, setCity, useStore } from "@/lib/store";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { CartSummary, EmptyState, Loading, QuoteProblem, useQuote } from "./cart-parts";
import { Field, fieldClass, phoneProps } from "./field";
import { FormMessage } from "./form-message";
import { ProductImage } from "./product-image";

export function CheckoutForm({ cities }: { cities: string[] }) {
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
  return (
    <form method="post" onSubmit={onSubmit} className="grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-10">
        <fieldset>
          <legend className="text-2xl font-bold tracking-tight">Contact</legend>
          {!user && <p className="mt-1 text-sm">Have an account? <Link href="/login?next=/checkout" className="font-semibold underline underline-offset-4">Sign in</Link></p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="name" required maxLength={100} autoComplete="name" defaultValue={user?.name} />
            <Field label="Phone" name="phone" required {...phoneProps} defaultValue={user?.phone} />
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={user?.email} className="sm:col-span-2" />
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-2xl font-bold tracking-tight">Delivery address</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Street address" name="street" required minLength={3} maxLength={300} autoComplete="street-address" defaultValue={user?.street} className="sm:col-span-2" />
            <label className="text-sm font-semibold">
              City
              <select name="city" value={city} onChange={(e) => setCity(e.target.value)} className={fieldClass}>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <Field label="Delivery note" name="note" maxLength={500} defaultValue={user?.note} placeholder="Gate code, landmark…" />
          </div>
        </fieldset>
        <section aria-labelledby="payment-title">
          <h2 id="payment-title" className="text-2xl font-bold tracking-tight">Payment</h2>
          <div className="mt-4 rounded-2xl border-2 border-pine bg-mint p-4"><b className="block">Cash on delivery</b><span className="text-sm">Pay when your order arrives.</span></div>
        </section>
      </div>
      <section aria-label="Order summary" className="rounded-3xl bg-mist p-6 lg:sticky lg:top-24">
        <h2 className="text-xl font-bold tracking-tight">Your order</h2>
        <ul className="my-3">
          {quote?.lines.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-2 text-sm">
              <ProductImage src={l.image} sizes="56px" className="size-14 shrink-0 rounded-lg bg-white" />
              <span className="flex-1">{l.name} <span className="whitespace-nowrap">× {l.quantity}</span></span>
              <b className="tabular-nums">{money((l.price ?? 0) * l.quantity)}</b>
            </li>
          ))}
        </ul>
        {failed && <QuoteProblem />}
        <div className="border-t border-pine/10 pt-4"><CartSummary city={city} /></div>
        {quote && fresh && !quote.ok && <p role="alert" className="mt-4 rounded-xl bg-[#fdecea] px-4 py-3 text-sm text-[#8c1d13]">Some items are not available in that quantity. <Link href="/cart" className="font-semibold underline underline-offset-4">Update your cart</Link></p>}
        <FormMessage result={result} className="mt-4" />
        <button type="submit" disabled={pending || !fresh || !quote?.ok || !!quote.promoError} className={`${button.buy} mt-5 h-13 w-full text-base`}>{pending ? "Placing Order…" : "Place Order"}</button>
        <p className="mt-3 text-center text-sm">By ordering you accept our <Link href="/terms" className="underline underline-offset-4">terms</Link>. <Link href="/cart" className="underline underline-offset-4">Edit cart</Link></p>
      </section>
    </form>
  );
}
