"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { safePath } from "../format";
import { authClient, getUser } from "../server/auth";
import { db } from "../server/db";
import { deleteFromImageKit, uploadToImageKit } from "../server/imagekit";
import { allow } from "../server/limit";
import * as v from "../server/validate";
import type { Result, StoredImage } from "../types";

const tooMany = {
  error: "Too many attempts. Please wait a few minutes and try again.",
};

export async function uploadShopPhoto(form: FormData): Promise<{ image: StoredImage } | { error: string }> {
  if (!(await allow("shop_upload", 20, 3600))) return tooMany;
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a photo first." };
  return uploadToImageKit(file).catch(() => ({ error: "The photo could not be uploaded. Please try again." }));
}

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
    shop_name: v.shopName,
    shop_owner_name: v.shopOwnerName,
    email: v.email,
    phone: z.union([z.literal(""), v.phone]),
    street: v.shopAddress,
    licence_no_1: v.licenceNo,
    licence_no_2: v.optionalLicenceNo,
    gst_number: v.optionalGst,
    licence_photo: v.storedImage,
    shop_photo: v.storedImage,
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
    user_metadata: {
      name: data.name,
      phone: data.phone,
      street: data.street,
      shop_name: data.shop_name,
      shop_owner_name: data.shop_owner_name,
      licence_no_1: data.licence_no_1,
      licence_no_2: data.licence_no_2,
      gst_number: data.gst_number,
    },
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

  const { error: profileError } = await db()
    .from("profiles")
    .update({
      shop_name: data.shop_name,
      shop_owner_name: data.shop_owner_name,
      street: data.street,
      licence_no_1: data.licence_no_1,
      licence_no_2: data.licence_no_2,
      gst_number: data.gst_number,
      licence_photo: data.licence_photo,
      shop_photo: data.shop_photo,
    })
    .eq("id", created.data.user.id);

  if (profileError) {
    console.error("Profile update on sign up failed", profileError.code);
    await db().auth.admin.deleteUser(created.data.user.id);
    return { error: "We could not save your shop details. Please try again." };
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

export async function updateAccountPassword(form: FormData): Promise<Result> {
  const { data, error } = v.readForm(form, {
    password: v.password,
    confirm_password: z.string().min(1, "Confirm your new password.").max(72),
  });
  if (error !== undefined) return { error };
  if (data.password !== data.confirm_password) return { error: "Passwords do not match." };
  if (!(await getUser())) return { error: "Please sign in again." };
  const { error: failed } = await (await authClient()).auth.updateUser({ password: data.password });
  if (failed)
    return {
      error:
        failed.code === "same_password"
          ? "Choose a password you have not used before."
          : "The password could not be updated. Please try again.",
    };
  return { message: "Password updated" };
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
    shop_name: z.string().trim().max(150),
    shop_owner_name: z.string().trim().max(100),
    licence_no_1: z.string().trim().max(80),
    licence_no_2: v.optionalLicenceNo,
    gst_number: v.optionalGst,
    licence_photo: v.storedImage,
    shop_photo: v.storedImage,
  });
  if (error !== undefined) return { error };
  const previousImages = [user.licence_photo, user.shop_photo].filter((img): img is StoredImage => Boolean(img));
  const { error: failed } = await db()
    .from("profiles")
    .update(data)
    .eq("id", user.id);
  if (failed) return { error: "Your details could not be saved. Please try again." };

  const removed = previousImages.filter(
    (img) => img.url !== data.licence_photo?.url && img.url !== data.shop_photo?.url,
  );
  if (removed.length) {
    const { data: unusedUrls } = await db().rpc("unused_images", { p_urls: removed.map((i) => i.url) });
    const unusedSet = new Set((unusedUrls ?? []) as string[]);
    await deleteFromImageKit(removed.filter((i) => unusedSet.has(i.url)));
  }

  return { message: "Details saved" };
}
