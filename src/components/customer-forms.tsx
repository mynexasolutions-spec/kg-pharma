"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveProfile, signOut } from "@/lib/actions/account";
import { cancelOrder, sendMessage, submitReview, trackOrder } from "@/lib/actions/shop";
import { notify, syncSession, useStore } from "@/lib/store";
import type { Profile, Result } from "@/lib/types";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { Field, fieldClass, phoneProps } from "./field";
import { FormMessage } from "./form-message";

const area = "field mt-1.5 block w-full rounded-xl border border-pine/40 bg-white p-4 text-base font-normal";

export function TrackForm() {
  const { pending, result, onSubmit } = useSubmit(trackOrder);
  return (
    <form method="post" onSubmit={onSubmit} className="max-w-3xl">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <Field label="Order number" name="number" required placeholder="KG-…" autoCapitalize="characters" />
        <Field label="Phone used at checkout" name="phone" required {...phoneProps} />
        <button type="submit" disabled={pending} className={button.primary}>{pending ? "Looking…" : "Track Order"}</button>
      </div>
      <FormMessage result={result} className="mt-6" />
    </form>
  );
}

export function ContactForm() {
  const { pending, result, onSubmit } = useSubmit(sendMessage, (_, form) => form.reset());
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4 rounded-3xl bg-mist p-6 sm:p-8">
      <h2 className="text-2xl font-bold tracking-tight">Send us a message</h2>
      <Field label="Your name" name="name" required maxLength={100} autoComplete="name" />
      <Field label="Phone or email" name="contact" required maxLength={200} hint="So we can reply to you" />
      <Field label="Order number" name="order_number" maxLength={30} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="text-sm font-semibold">Message<textarea name="body" required maxLength={3000} rows={5} className={area} /></label>
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-fit`}>{pending ? "Sending…" : "Send Message"}</button>
    </form>
  );
}

export function ProfileForm({ user, cities }: { user: Profile; cities: string[] }) {
  const router = useRouter();
  const { pending, result, onSubmit } = useSubmit(saveProfile, async (r) => {
    if (r.message) notify(r.message);
    await syncSession();
  });
  const leave = async () => {
    await signOut();
    await syncSession();
    router.push("/");
  };
  return (
    <form method="post" onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
      <p className="text-sm sm:col-span-2">Signed in as <b>{user.email}</b></p>
      <Field label="Full name" name="name" required maxLength={100} autoComplete="name" defaultValue={user.name} />
      <Field label="Phone" name="phone" {...phoneProps} defaultValue={user.phone} />
      <Field label="Street address" name="street" maxLength={300} autoComplete="street-address" defaultValue={user.street} className="sm:col-span-2" />
      <label className="text-sm font-semibold">City<select name="city" defaultValue={user.city || cities[0]} className={fieldClass}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
      <Field label="Delivery note" name="note" maxLength={500} defaultValue={user.note} />
      <FormMessage result={result} className="sm:col-span-2" />
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={button.primary}>{pending ? "Saving…" : "Save Details"}</button>
        <button type="button" onClick={leave} className={`${button.outline} h-12 px-6`}>Sign Out</button>
      </div>
    </form>
  );
}

export function CancelOrder({ number, token }: { number: string; token: string | null }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Result>({});
  const cancel = () => {
    if (!window.confirm("Cancel this order?")) return;
    start(async () => setResult(await cancelOrder(number, token).catch(() => ({ error: "The order could not be cancelled. Please try again." }))));
  };
  return (
    <div className="mt-6">
      <button type="button" disabled={pending} onClick={cancel} className={`${button.outline} h-11 w-full`}>{pending ? "Cancelling…" : "Cancel Order"}</button>
      <FormMessage result={result} className="mt-3" />
    </div>
  );
}

export function ReviewForm({ productId, slug }: { productId: string; slug: string }) {
  const { user } = useStore();
  const { pending, result, onSubmit } = useSubmit(submitReview, (_, form) => form.reset());
  if (!user) return <p className="rounded-2xl bg-mint p-5">Bought this product? <Link href={`/login?next=/product/${slug}`} className="font-semibold underline underline-offset-4">Sign in</Link> to write a review.</p>;
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4 rounded-3xl bg-mist p-6">
      <h3 className="text-xl font-bold tracking-tight">Write a review</h3>
      <input type="hidden" name="product_id" value={productId} />
      <label className="text-sm font-semibold">
        Rating
        <select name="rating" required defaultValue="" className={fieldClass}>
          <option value="" disabled>Choose…</option>
          {["Excellent", "Good", "Okay", "Poor", "Bad"].map((l, i) => <option key={l} value={5 - i}>{5 - i} stars: {l}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Your review<textarea name="body" required maxLength={1500} rows={4} className={area} /></label>
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-fit`}>{pending ? "Sending…" : "Send Review"}</button>
    </form>
  );
}
