"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { safePath } from "../format";
import { authClient, getUser } from "../server/auth";
import { db } from "../server/db";
import { allow } from "../server/limit";
import * as v from "../server/validate";
import type { Result } from "../types";

const tooMany = {
  error: "Too many attempts. Please wait a few minutes and try again.",
};

export async function signIn(form: FormData): Promise<Result> {
  const { data, error } = v.readForm(form, {
    email: v.email,
    password: z.string().min(1, "Enter your password.").max(200),
    next: z.string(),
  });
  if (error !== undefined) return { error };
  if (!(await allow("login", 10, 900, data.email))) return tooMany;
  const { data: session, error: failed } = await (
    await authClient()
  ).auth.signInWithPassword({ email: data.email, password: data.password });
  if (failed)
    return {
      error:
        failed.status === 429
          ? tooMany.error
          : "That email and password do not match.",
    };
  const next = safePath(data.next, "/account");
  if (next !== "/account") return { url: next };
  // Admins who were not heading anywhere in particular start in the dashboard.
  const { data: profile } = await db()
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
    .maybeSingle<{ role: string }>();
  return { url: profile?.role === "admin" ? "/admin" : next };
}

export async function signUp(form: FormData): Promise<Result> {
  const { data, error } = v.readForm(form, {
    name: v.name,
    email: v.email,
    phone: z.union([z.literal(""), v.phone]),
    password: v.password,
    next: z.string(),
  });
  if (error !== undefined) return { error };
  if (!(await allow("signup", 8, 3600))) return tooMany;
  // Accounts are ready at once: Supabase's built-in email is too limited to rely on for confirmations.
  const created = await db().auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: { name: data.name, phone: data.phone },
  });
  if (created.error) {
    if (created.error.code === "email_exists")
      return {
        error: "There is already an account with that email. Try signing in.",
      };
    if (created.error.code === "weak_password")
      return { error: "Please choose a stronger password." };
    console.error("Sign up failed", created.error.code);
    return { error: "We could not create the account. Please try again." };
  }
  const { error: failed } = await (
    await authClient()
  ).auth.signInWithPassword({ email: data.email, password: data.password });
  return { url: failed ? "/login" : safePath(data.next, "/account") };
}

export async function signOut() {
  await (await authClient()).auth.signOut({ scope: "local" });
}

export async function requestPasswordReset(form: FormData): Promise<Result> {
  const { data, error } = v.readForm(form, { email: v.email });
  if (error !== undefined) return { error };
  if (!(await allow("reset", 5, 3600))) return tooMany;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const protocol = h.get("x-forwarded-proto") ?? "http";
  // Supabase only follows addresses on its Redirect URLs list.
  const { error: failed } = await (
    await authClient()
  ).auth.resetPasswordForEmail(data.email, {
    redirectTo: `${protocol}://${host}/auth/callback`,
  });
  if (failed) console.error("Password reset email failed", failed.code);
  return {
    message:
      "If that email has an account, a reset link is on its way. Please check your spam folder too.",
  };
}

export async function changePassword(form: FormData): Promise<Result> {
  const { data, error } = v.readForm(form, { password: v.password });
  if (error !== undefined) return { error };
  if (!(await getUser()))
    return { error: "Your link has expired. Please ask for a new one." };
  const { error: failed } = await (
    await authClient()
  ).auth.updateUser({ password: data.password });
  if (failed)
    return {
      error:
        failed.code === "same_password"
          ? "Choose a password you have not used before."
          : "The password could not be changed. Please ask for a new link.",
    };
  return { url: "/account" };
}

export async function saveProfile(form: FormData): Promise<Result> {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  const { data, error } = v.readForm(form, {
    name: v.name,
    phone: z.union([z.literal(""), v.phone]),
    street: z.string().trim().max(300),
    city: z.string().trim().max(100),
    note: z.string().trim().max(500),
  });
  if (error !== undefined) return { error };
  const { error: failed } = await db()
    .from("profiles")
    .update(data)
    .eq("id", user.id);
  return failed
    ? { error: "Your details could not be saved. Please try again." }
    : { message: "Details saved" };
}
