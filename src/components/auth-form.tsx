"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { changePassword, requestPasswordReset, signIn, signUp } from "@/lib/actions/account";
import { safePath } from "@/lib/format";
import { syncSession } from "@/lib/store";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { Field, PasswordField, phoneProps } from "./field";
import { FormMessage } from "./form-message";

const link = "font-semibold underline underline-offset-4";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const next = safePath(useSearchParams().get("next"), "/account");
  const other = `${register ? "/login" : "/register"}${next === "/account" ? "" : `?next=${encodeURIComponent(next)}`}`;
  const { pending, result, onSubmit } = useSubmit(register ? signUp : signIn, async (_, form) => {
    form.reset();
    await syncSession();
  });
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      {register && <Field label="Full name" name="name" required maxLength={100} autoComplete="name" />}
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      {register && <Field label="Phone" name="phone" {...phoneProps} />}
      <PasswordField
        label="Password"
        name="password"
        aside={!register && <Link href="/forgot-password" className="underline underline-offset-4">Forgot password?</Link>}
        required
        minLength={register ? 8 : undefined}
        maxLength={72}
        autoComplete={register ? "new-password" : "current-password"}
        hint={register ? "At least 8 characters" : undefined}
      />
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} mt-2 w-full`}>{pending ? "Please wait…" : register ? "Create Account" : "Sign In"}</button>
      <p className="mt-2 border-t border-pine/10 pt-5 text-center text-sm">{register ? "Already have an account?" : "New here?"} <Link href={other} className={link}>{register ? "Sign in" : "Create an account"}</Link></p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const expired = useSearchParams().has("expired");
  const { pending, result, onSubmit } = useSubmit(requestPasswordReset);
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4">
      {expired && !result.message && <FormMessage result={{ error: "That link has expired or was opened in a different browser. Please ask for a new one." }} />}
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-full`}>{pending ? "Sending…" : "Send Reset Link"}</button>
      <Link href="/login" className="text-center text-sm underline underline-offset-4">Back to sign in</Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const { pending, result, onSubmit } = useSubmit(changePassword, () => syncSession());
  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-4">
      <PasswordField label="New password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" hint="At least 8 characters" />
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${button.primary} w-full`}>{pending ? "Saving…" : "Save Password"}</button>
    </form>
  );
}
