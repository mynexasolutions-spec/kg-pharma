import "server-only";
import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
export const phone = z.string().trim().max(25).regex(/^[0-9+ -]{7,25}$/, "Enter a valid phone number.").refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a valid phone number.");
export const email = z.email("Enter a valid email address.").max(200).transform((v) => v.toLowerCase());
export const name = text(100).min(1, "Enter your name.");
export const password = z.string().min(8, "Use at least 8 characters for the password.").max(72, "Use at most 72 characters for the password.");
export const optionalEmail = z.union([z.literal(""), email]);

export const items = z.array(z.object({ id: z.uuid(), quantity: z.number().int().min(1).max(99) })).max(100);
export const cartMap = z.record(z.uuid(), z.number().int().min(1).max(99)).refine((c) => Object.keys(c).length <= 100);
export const promo = text(30);

export const customer = z.object({ name, phone, email: optionalEmail, street: text(300).min(3, "Enter your street address."), city: text(100).min(1), note: text(500) });
export const longText = (max: number, message: string) => text(max).min(1, message);

/** Read named fields from a form and check them; returns the first problem in plain words. */
export function readForm<T extends z.ZodRawShape>(form: FormData, shape: T): { data: z.infer<z.ZodObject<T>>; error?: undefined } | { data?: undefined; error: string } {
  const raw = Object.fromEntries(Object.keys(shape).map((k) => [k, form.get(k) ?? ""]));
  const result = z.object(shape).safeParse(raw);
  return result.success ? { data: result.data } : { error: result.error.issues[0]?.message ?? "Please check the form." };
}
