"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { changePassword, requestPasswordReset, signIn, signUp } from "@/lib/actions/account";
import { safePath } from "@/lib/format";
import { syncSession } from "@/lib/store";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { Field, PasswordField, phoneProps } from "./field";
import { FormMessage } from "./form-message";
import { Icon } from "./icons";

function FieldSvg({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const icons = {
  user: <FieldSvg d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0" />,
  mail: <FieldSvg d="M4 6h16v12H4zm0 .5 8 6.5 8-6.5" />,
  phone: <FieldSvg d="M6.5 3.5h3l1.5 4.5-2.2 1.6a12 12 0 0 0 5.6 5.6l1.6-2.2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />,
  lock: <FieldSvg d="M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Zm3 0V7.5a4 4 0 0 1 8 0V11" />,
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const next = safePath(useSearchParams().get("next"), "/account");
  const suffix = next === "/account" ? "" : `?next=${encodeURIComponent(next)}`;
  const loginHref = `/login${suffix}`;
  const registerHref = `/register${suffix}`;

  const { pending, result, onSubmit } = useSubmit(register ? signUp : signIn, async (_, form) => {
    form.reset();
    await syncSession();
  });

  return (
    <div>
      {/* Segmented Login / Register Switcher */}
      <nav aria-label="Authentication mode" className="mb-5 grid grid-cols-2 rounded-xl bg-mist p-1 ring-1 ring-pine/10">
        {[
          { id: "login", label: "Sign In", href: loginHref, active: !register },
          { id: "register", label: "Create Account", href: registerHref, active: register },
        ].map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={`relative flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors sm:text-sm ${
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

      <form method="post" onSubmit={onSubmit} className="grid gap-3.5 sm:gap-4">
        <input type="hidden" name="next" value={next} />
        {register && (
          <Field
            label="Full name"
            name="name"
            required
            maxLength={100}
            autoComplete="name"
            placeholder="Your full name"
            icon={icons.user}
          />
        )}
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          icon={icons.mail}
        />
        {register && (
          <Field
            label="Phone"
            name="phone"
            placeholder="+880 1XXX-XXXXXX"
            icon={icons.phone}
            {...phoneProps}
          />
        )}
        <PasswordField
          label="Password"
          name="password"
          icon={icons.lock}
          placeholder={register ? "At least 8 characters" : "Enter your password"}
          aside={
            !register && (
              <Link href="/forgot-password" className="text-xs font-semibold text-leaf underline-offset-4 hover:underline">
                Forgot password?
              </Link>
            )
          }
          required
          minLength={register ? 8 : undefined}
          maxLength={72}
          autoComplete={register ? "new-password" : "current-password"}
          hint={register ? "Use at least 8 characters" : undefined}
        />

        <FormMessage result={result} />

        <motion.button
          type="submit"
          disabled={pending}
          whileTap={pending ? undefined : { scale: 0.985 }}
          className={`${button.primary} mt-1 h-12 w-full shadow-xs`}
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

        <p className="mt-1 flex items-center justify-center gap-1.5 border-t border-pine/10 pt-4 text-center text-xs text-pine/65">
          <svg viewBox="0 0 24 24" className="size-3.5 text-leaf" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
