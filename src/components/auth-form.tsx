"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { changePassword, registerDoctor, requestPasswordReset, signIn, signUp } from "@/lib/actions/account";
import { safePath } from "@/lib/format";
import { syncSession } from "@/lib/store";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { Field, PasswordField, phoneProps } from "./field";
import { FormMessage } from "./form-message";
import { Icon } from "./icons";
import { ShopPhotoUpload } from "./shop-photo-upload";

function FieldSvg({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const icons = {
  user: <FieldSvg d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0" />,
  shop: <FieldSvg d="M3 9.5 4.5 4h15L21 9.5a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 9.5ZM5 12v8h14v-8M9.5 20v-5h5v5" />,
  pin: <FieldSvg d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  licence: <FieldSvg d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 5h5m-5 4h10" />,
  gst: <FieldSvg d="M6 3h9l4 4v14H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm8 0v4h4M9 12h6m-6 4h4" />,
  mail: <FieldSvg d="M4 6h16v12H4zm0 .5 8 6.5 8-6.5" />,
  phone: <FieldSvg d="M6.5 3.5h3l1.5 4.5-2.2 1.6a12 12 0 0 0 5.6 5.6l1.6-2.2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />,
  lock: <FieldSvg d="M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Zm3 0V7.5a4 4 0 0 1 8 0V11" />,
  clinic: <FieldSvg d="M4 21V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M2 21h20M12 8v6M9 11h6M10 21v-4h4v4" />,
  stethoscope: (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 3v6a4.5 4.5 0 0 0 9 0V3M6 3h3M12 3h3M9 13.5V16a4.5 4.5 0 0 0 9 0v-3.5" />
      <circle cx="18" cy="10.5" r="2" />
    </svg>
  ),
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const searchParams = useSearchParams();
  const next = safePath(searchParams.get("next"), "/account");
  const suffix = next === "/account" ? "" : `?next=${encodeURIComponent(next)}`;
  const loginHref = `/login${suffix}`;
  const registerHref = `/register${suffix}`;
  const [regType, setRegType] = useState<"shop" | "doctor">(() =>
    searchParams.get("type") === "doctor" ? "doctor" : "shop",
  );

  const action = register ? (regType === "doctor" ? registerDoctor : signUp) : signIn;
  const { pending, result, onSubmit } = useSubmit(action, async (_, form) => {
    form.reset();
    await syncSession();
  });

  return (
    <div>
      {/* Segmented Login / Register Switcher */}
      <nav aria-label="Authentication mode" className={`${register ? "mx-auto mb-5 max-w-md" : "mb-5"} grid grid-cols-2 rounded-xl bg-mist p-1 ring-1 ring-pine/10`}>
        {[
          { id: "login", label: "Sign In", href: loginHref, active: !register },
          { id: "register", label: "Create Account", href: registerHref, active: register },
        ].map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={`relative flex h-10.5 items-center justify-center rounded-lg text-sm font-semibold transition-colors sm:text-[15px] ${
              tab.active ? "text-white" : "text-pine/75 hover:text-pine-deep"
            }`}
          >
            {tab.active && (
              <motion.span
                layoutId="auth-mode-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-pine shadow-xs"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </Link>
        ))}
      </nav>

      {register && (
        <div role="radiogroup" aria-label="Account type" className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          <button
            type="button"
            role="radio"
            aria-checked={regType === "shop"}
            onClick={() => setRegType("shop")}
            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
              regType === "shop"
                ? "border-pine bg-mint/80 shadow-xs ring-2 ring-pine/15"
                : "border-pine/15 bg-white hover:border-pine/35 hover:bg-mist/60"
            }`}
          >
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${
                regType === "shop" ? "bg-pine text-white" : "bg-mist text-pine"
              }`}
              aria-hidden="true"
            >
              {icons.shop}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-pine-deep">Medical Store / Shop</span>
              <span className="block truncate text-xs text-pine/65">Drug licence &amp; shop details</span>
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={regType === "doctor"}
            onClick={() => setRegType("doctor")}
            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
              regType === "doctor"
                ? "border-pine bg-mint/80 shadow-xs ring-2 ring-pine/15"
                : "border-pine/15 bg-white hover:border-pine/35 hover:bg-mist/60"
            }`}
          >
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${
                regType === "doctor" ? "bg-pine text-white" : "bg-mist text-pine"
              }`}
              aria-hidden="true"
            >
              {icons.stethoscope}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-pine-deep">Doctor / Clinic</span>
              <span className="block truncate text-xs text-pine/65">No drug licence required</span>
            </span>
          </button>
        </div>
      )}

      <form method="post" onSubmit={onSubmit} className="grid gap-4 sm:gap-5">
        <input type="hidden" name="next" value={next} />
        {register && regType === "doctor" ? (
          <>
            <div className="flex items-center gap-2.5 rounded-2xl border border-leaf/25 bg-mint/60 px-4 py-2.5 text-xs font-semibold text-pine-deep sm:text-sm">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-pine text-white" aria-hidden="true">
                {icons.stethoscope}
              </span>
              <span>Doctor Registration — Drug licence is not required for clinic accounts.</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                label="Name of Clinic"
                name="clinic_name"
                required
                maxLength={150}
                autoComplete="organization"
                placeholder="Enter clinic or hospital name"
                icon={icons.clinic}
              />
              <Field
                label="Name of Doctor"
                name="doctor_name"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="Dr. Full Name"
                icon={icons.stethoscope}
              />
            </div>

            <Field
              label="Address"
              name="street"
              required
              minLength={3}
              maxLength={300}
              autoComplete="street-address"
              placeholder="Clinic full address, street, city & pincode"
              icon={icons.pin}
            />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                label="Contact No."
                name="phone"
                required
                placeholder="+91 98XXX XXXXX"
                icon={icons.phone}
                {...phoneProps}
              />
              <Field
                label="Email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="doctor@clinic.com"
                icon={icons.mail}
              />
            </div>

            <PasswordField
              label="Password"
              name="password"
              icon={icons.lock}
              placeholder="At least 8 characters"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              hint="Use at least 8 characters"
            />
          </>
        ) : register ? (
          <>
            {/* Row 1: 2 columns */}
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                label="Full name"
                name="name"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="Your full name"
                icon={icons.user}
              />
              <Field
                label="Shop owner name"
                name="shop_owner_name"
                required
                maxLength={100}
                placeholder="Owner full name"
                icon={icons.user}
              />
            </div>

            {/* Row 2: 2 columns */}
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                label="Shop name"
                name="shop_name"
                required
                maxLength={150}
                autoComplete="organization"
                placeholder="Medical / pharmacy name"
                icon={icons.shop}
              />
              <Field
                label="Phone"
                name="phone"
                placeholder="+91 98XXX XXXXX"
                icon={icons.phone}
                {...phoneProps}
              />
            </div>

            {/* Row 3: Email (full width) */}
            <Field
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              icon={icons.mail}
            />

            {/* Row 4: Address (full width) */}
            <Field
              label="Address"
              name="street"
              required
              minLength={3}
              maxLength={300}
              autoComplete="street-address"
              placeholder="Full shop address, street, city & pincode"
              icon={icons.pin}
            />

            {/* Row 5: Licence No. (2 columns) */}
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                label="Licence No. 1"
                name="licence_no_1"
                required
                maxLength={80}
                placeholder="e.g. Form 20 / DL-1"
                icon={icons.licence}
              />
              <Field
                label="Licence No. 2"
                name="licence_no_2"
                maxLength={80}
                placeholder="e.g. Form 21 / DL-2"
                icon={icons.licence}
              />
            </div>

            {/* Row 6: Photo uploads side-by-side (2 columns) */}
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <ShopPhotoUpload
                label="Shop Licence Photo"
                name="licence_photo"
                compact
              />
              <ShopPhotoUpload
                label="Shop Photo"
                name="shop_photo"
                compact
              />
            </div>

            {/* Row 7: GST (optional) full width above Password */}
            <Field
              label="GST No."
              name="gst_number"
              maxLength={20}
              autoCapitalize="characters"
              placeholder="e.g. 27AABCU9603R1ZM"
              icon={icons.gst}
            />

            {/* Row 8: Password (full width) */}
            <PasswordField
              label="Password"
              name="password"
              icon={icons.lock}
              placeholder="At least 8 characters"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              hint="Use at least 8 characters"
            />
          </>
        ) : (
          <>
            <Field
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              icon={icons.mail}
            />
            <PasswordField
              label="Password"
              name="password"
              icon={icons.lock}
              placeholder="Enter your password"
              aside={
                <Link href="/forgot-password" className="text-xs font-semibold text-leaf underline-offset-4 hover:underline sm:text-[13px]">
                  Forgot password?
                </Link>
              }
              required
              maxLength={72}
              autoComplete="current-password"
            />
          </>
        )}

        <FormMessage result={result} />

        <motion.button
          type="submit"
          disabled={pending}
          whileTap={pending ? undefined : { scale: 0.985 }}
          className={`${button.primary} mt-1 h-12 w-full text-[15px] shadow-xs sm:h-[3.25rem] sm:text-base`}
        >
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
              <span>Please wait…</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span>{register ? "Create Account" : "Sign In"}</span>
              <Icon name="arrow" className="size-4" />
            </span>
          )}
        </motion.button>

        <p className="mt-1 flex items-center justify-center gap-1.5 border-t border-pine/10 pt-4 text-center text-sm text-pine/70">
          <svg viewBox="0 0 24 24" className="size-4 text-leaf" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
          </svg>
          <span>{register ? "Already have an account?" : "New to KG Pharma?"}</span>
          <Link href={register ? loginHref : registerHref} className="font-semibold text-pine underline underline-offset-4">
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </form>
    </div>
  );
}

export function ForgotPasswordForm() {
  const expired = useSearchParams().has("expired");
  const { pending, result, onSubmit } = useSubmit(requestPasswordReset);
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4">
      {expired && !result.message && <FormMessage result={{ error: "That link has expired or was opened in a different browser. Please ask for a new one." }} />}
      <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" icon={icons.mail} />
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-full`}>{pending ? "Sending…" : "Send Reset Link"}</button>
      <Link href="/login" className="text-center text-sm font-semibold text-pine underline-offset-4 hover:underline">Back to sign in</Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const { pending, result, onSubmit } = useSubmit(changePassword, () => syncSession());
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4">
      <PasswordField label="New password" name="password" icon={icons.lock} required minLength={8} maxLength={72} autoComplete="new-password" hint="At least 8 characters" />
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-full`}>{pending ? "Saving…" : "Save Password"}</button>
    </form>
  );
}
