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
import { ShopPhotoUpload } from "./shop-photo-upload";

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
    <form method="post" onSubmit={onSubmit} className="grid gap-4 rounded-3xl border border-pine/12 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_16px_40px_-20px_rgba(1,60,44,0.18)] sm:p-8">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">Send us a message</h2>
        <p className="mt-1 text-sm text-pine/70">Leave your contact details and our team will get back to you promptly.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" required maxLength={100} autoComplete="name" />
        <Field label="Phone or email" name="contact" required maxLength={200} hint="So we can reply to you" />
      </div>
      <Field label="Order number" name="order_number" maxLength={30} placeholder="KG-… (optional)" />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="text-sm font-semibold">Message<textarea name="body" required maxLength={3000} rows={4} className={area} /></label>
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-full sm:w-fit sm:px-8`}>{pending ? "Sending…" : "Send Message"}</button>
    </form>
  );
}

export function ProfileForm({ user, cities, hideSignOut = false }: { user: Profile; cities: string[]; hideSignOut?: boolean }) {
  const router = useRouter();
  const { pending, result, onSubmit } = useSubmit(saveProfile, async (r) => {
    if (r.message) notify(r.message);
    await syncSession();
    router.refresh();
  });
  const leave = async () => {
    await signOut();
    await syncSession();
    router.push("/");
  };
  const isDoctor = user.account_type === "doctor";
  return (
    <form method="post" onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
      <p className="text-sm sm:col-span-2">Signed in as <b>{user.email || user.phone}</b></p>
      {isDoctor ? (
        <>
          <input type="hidden" name="shop_name" value={user.shop_name} />
          <input type="hidden" name="shop_owner_name" value={user.shop_owner_name} />
          <input type="hidden" name="licence_no_1" value={user.licence_no_1} />
          <input type="hidden" name="licence_no_2" value={user.licence_no_2} />
          <input type="hidden" name="gst_number" value={user.gst_number} />
          <input type="hidden" name="licence_photo" value={JSON.stringify(user.licence_photo)} />
          <input type="hidden" name="shop_photo" value={JSON.stringify(user.shop_photo)} />
          <Field label="Name of Clinic" name="clinic_name" maxLength={150} autoComplete="organization" defaultValue={user.clinic_name} />
          <Field label="Name of Doctor" name="doctor_name" maxLength={100} defaultValue={user.doctor_name || user.name} />
          <Field label="Full name" name="name" required maxLength={100} autoComplete="name" defaultValue={user.name} />
          <Field label="Contact No." name="phone" {...phoneProps} defaultValue={user.phone} />
          <Field label="Address" name="street" maxLength={300} autoComplete="street-address" defaultValue={user.street} className="sm:col-span-2" />
        </>
      ) : (
        <>
          <input type="hidden" name="clinic_name" value={user.clinic_name} />
          <input type="hidden" name="doctor_name" value={user.doctor_name} />
          <Field label="Full name" name="name" required maxLength={100} autoComplete="name" defaultValue={user.name} />
          <Field label="Phone" name="phone" {...phoneProps} defaultValue={user.phone} />
          <Field label="Shop name" name="shop_name" maxLength={150} autoComplete="organization" defaultValue={user.shop_name} />
          <Field label="Shop owner name" name="shop_owner_name" maxLength={100} defaultValue={user.shop_owner_name} />
          <Field label="Address" name="street" maxLength={300} autoComplete="street-address" defaultValue={user.street} className="sm:col-span-2" />
          <Field label="Licence No. 1" name="licence_no_1" maxLength={80} defaultValue={user.licence_no_1} />
          <Field label="Licence No. 2" name="licence_no_2" maxLength={80} defaultValue={user.licence_no_2} />
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:col-span-2">
            <ShopPhotoUpload label="Shop Licence Photo" name="licence_photo" defaultValue={user.licence_photo} />
            <ShopPhotoUpload label="Shop Photo" name="shop_photo" defaultValue={user.shop_photo} />
          </div>
          <Field label="GST No." name="gst_number" maxLength={20} autoCapitalize="characters" defaultValue={user.gst_number} />
        </>
      )}
      <label className="text-sm font-semibold text-pine-deep">City<select name="city" defaultValue={user.city || cities[0]} className={fieldClass}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
      <Field label="Delivery note" name="note" maxLength={500} defaultValue={user.note} className="sm:col-span-2" />
      <FormMessage result={result} className="sm:col-span-2" />
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={`${button.primary} w-full sm:w-auto`}>{pending ? "Saving…" : "Save Details"}</button>
        {!hideSignOut && <button type="button" onClick={leave} className={`${button.outline} h-12 w-full px-6 sm:w-auto`}>Sign Out</button>}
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
