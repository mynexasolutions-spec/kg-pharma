"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { resources, settingsFields, type Values } from "../admin-resources";
import { digits, slugify } from "../format";
import { getAllSettings, getRecord, imagesIn, parseFields } from "../server/admin";
import { requireAdmin } from "../server/auth";
import { db } from "../server/db";
import { deleteFromImageKit, uploadToImageKit } from "../server/imagekit";
import { CATALOG, CONTENT } from "../server/queries";
import * as v from "../server/validate";
import { myWorkStatuses, orderStatuses, type Result, type StoredImage } from "../types";

const id = z.uuid();
const expire = (tag: "catalog" | "content" | null) => {
  if (tag) updateTag(tag === "catalog" ? CATALOG : CONTENT);
  // Always finish by refreshing the list or form on screen.
  refresh();
};

/** Remove pictures from ImageKit once nothing in the store shows them. */
async function tidyImages(images: StoredImage[]) {
  if (!images.length) return;
  const { data } = await db().rpc("unused_images", { p_urls: images.map((i) => i.url) });
  const unused = new Set((data ?? []) as string[]);
  await deleteFromImageKit(images.filter((i) => unused.has(i.url)));
}

function explain(error: { code: string; message: string }) {
  if (error.code === "23505") return "Another entry already uses that code or web address.";
  if (error.code === "23514" && error.message.includes("was")) return "The price before discount must be higher than the price.";
  if (error.code === "23503") return "That category no longer exists. Choose another one.";
  console.error("Admin save failed", error.code, error.message);
  return "It could not be saved. Please check the form and try again.";
}

export async function saveRecord(form: FormData): Promise<Result> {
  await requireAdmin();
  const key = String(form.get("resource"));
  const resource = Object.hasOwn(resources, key) ? resources[key] : undefined;
  if (!resource) return { error: "Unknown list." };
  const { values, error } = parseFields(resource.fields, form);
  if (error !== undefined) return { error };
  if ("slug" in values && !values.slug) {
    values.slug = slugify(String(values.name)).slice(0, 80).replace(/-+$/, "");
    if (!values.slug) return { error: "Type a web address using English letters or numbers." };
  }
  if (typeof values.was === "number" && values.was <= Number(values.price)) return { error: "The price before discount must be higher than the price." };

  const recordId = String(form.get("id") ?? "");
  if (recordId) {
    const before = await getRecord(resource, recordId);
    if (!before) return { error: "This entry no longer exists." };
    // Orders may have come in while the form was open, so only touch the stock if it was edited.
    const shown = Number(form.get("stock_shown"));
    if ("stock" in values && Number.isInteger(shown) && values.stock === shown) delete values.stock;
    const { error: failed } = await db().from(resource.table).update(values).eq("id", recordId);
    if (failed) return { error: explain(failed) };
    await tidyImages(imagesIn(resource.fields, before));
  } else {
    if (resource.fixed) return { error: "New entries cannot be added here." };
    const { error: failed } = await db().from(resource.table).insert(values);
    if (failed) return { error: explain(failed) };
  }
  expire(resource.tag);
  return { message: recordId ? "Changes saved" : `Added ${resource.one}`, url: `/admin/${key}` };
}

export async function deleteRecord(key: string, recordId: string): Promise<Result> {
  await requireAdmin();
  const resource = Object.hasOwn(resources, key) ? resources[key] : undefined;
  if (!resource || resource.fixed || !id.safeParse(recordId).success) return { error: "This cannot be deleted." };
  const before = await getRecord(resource, recordId);
  if (!before) return { error: "This entry no longer exists." };
  const { error } = await db().from(resource.table).delete().eq("id", recordId);
  if (error) return { error: error.code === "23503" ? "Move or delete the products in this category first." : "It could not be deleted. Please try again." };
  await tidyImages(imagesIn(resource.fields, before));
  expire(resource.tag);
  return { message: `Deleted ${resource.one}`, url: `/admin/${key}` };
}

export async function uploadImage(form: FormData): Promise<{ image: StoredImage } | { error: string }> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a picture first." };
  return uploadToImageKit(file).catch(() => ({ error: "The picture could not be uploaded. Please try again." }));
}

export async function saveSettings(form: FormData): Promise<Result> {
  await requireAdmin();
  const { values, error } = parseFields(settingsFields, form);
  if (error !== undefined) return { error };
  const before: Values = await getAllSettings();
  const { error: failed } = await db().from("settings").update({ data: { ...before, ...values } }).eq("id", 1);
  if (failed) return { error: explain(failed) };
  await tidyImages(imagesIn(settingsFields, before));
  expire("content");
  return { message: "Settings saved" };
}

export async function saveAnnouncement(form: FormData): Promise<Result> {
  await requireAdmin();
  const text = z.string().trim().max(250, "Announcement can be up to 250 characters.").safeParse(form.get("announcement") ?? "");
  if (!text.success) return { error: text.error.issues[0]?.message ?? "Check the announcement text." };
  const rawSpeed = String(form.get("announcement_speed") ?? "").trim();
  const speedNum = rawSpeed === "" ? null : Number(rawSpeed);
  if (speedNum !== null && (!Number.isInteger(speedNum) || speedNum < 10 || speedNum > 90)) {
    return { error: "Scroll duration must be between 10 and 90 seconds." };
  }
  const before: Values = await getAllSettings();
  const { error } = await db().from("settings").update({ data: { ...before, announcement: text.data, announcement_speed: speedNum } }).eq("id", 1);
  if (error) return { error: "Could not save announcement." };
  expire("content");
  return { message: text.data ? "Announcement updated" : "Announcement hidden" };
}

export async function setOrderStatus(orderId: string, status: string): Promise<Result> {
  await requireAdmin();
  const input = z.object({ orderId: id, status: z.enum(orderStatuses) }).safeParse({ orderId, status });
  if (!input.success) return { error: "Unknown status." };
  const { data: problem, error } = await db().rpc("set_order_status", { p_order: orderId, p_status: status, p_only_from: null });
  if (error || problem) return { error: problem ?? "The status could not be changed." };
  expire(status === "cancelled" ? "catalog" : null);
  return { message: "Order updated" };
}

export async function setOrderPaid(orderId: string, paid: boolean): Promise<Result> {
  await requireAdmin();
  const { error } = await db().from("orders").update({ paid: paid === true }).eq("id", id.parse(orderId));
  if (error) return { error: "The payment could not be updated." };
  expire(null);
  return { message: paid ? "Marked as paid" : "Marked as unpaid" };
}

export async function setAdmin(userId: string, admin: boolean): Promise<Result> {
  const me = await requireAdmin();
  // Stops the last admin locking everyone out.
  if (userId === me.id) return { error: "You cannot change your own role." };
  const { error } = await db().from("profiles").update({ role: admin === true ? "admin" : "customer" }).eq("id", id.parse(userId));
  if (error) return { error: "The role could not be changed." };
  expire(null);
  return { message: admin ? "Now an admin" : "No longer an admin" };
}

export async function setConsumerApproval(userId: string, approved: boolean): Promise<Result> {
  await requireAdmin();
  const { error } = await db()
    .from("profiles")
    .update({ consumer_approved: approved === true })
    .eq("id", id.parse(userId))
    .eq("account_type", "consumer");
  if (error) return { error: "Could not update consumer approval." };
  expire(null);
  return { message: approved ? "Consumer approved" : "Consumer approval revoked" };
}

export async function deleteCustomer(userId: string): Promise<Result> {
  const me = await requireAdmin();
  const targetId = id.parse(userId);
  if (targetId === me.id) return { error: "You cannot delete your own account." };

  const { data: before } = await db()
    .from("profiles")
    .select("licence_photo, shop_photo")
    .eq("id", targetId)
    .maybeSingle<{ licence_photo: StoredImage | null; shop_photo: StoredImage | null }>();

  const { error } = await db().auth.admin.deleteUser(targetId);
  if (error) {
    console.error("Delete customer failed", error.code, error.message);
    return { error: "Could not delete this customer account. Please try again." };
  }

  const photos = [before?.licence_photo, before?.shop_photo].filter((img): img is StoredImage => Boolean(img));
  await tidyImages(photos);
  expire(null);
  return { message: "Customer deleted" };
}

export async function setReview(reviewId: string, action: "approve" | "hide" | "delete"): Promise<Result> {
  await requireAdmin();
  const table = db().from("product_reviews");
  const { error } = await (action === "delete" ? table.delete() : table.update({ approved: action === "approve" })).eq("id", id.parse(reviewId));
  if (error) return { error: "The review could not be updated." };
  expire("catalog");
  return { message: action === "delete" ? "Review deleted" : action === "approve" ? "Review published" : "Review hidden" };
}

/** Takes the placeholder star ratings off products nobody has reviewed yet. */
export async function clearSampleRatings(): Promise<Result> {
  await requireAdmin();
  const { error } = await db().from("products").update({ rating_avg: null }).eq("rating_count", 0);
  if (error) return { error: "The ratings could not be removed." };
  expire("catalog");
  return { message: "Sample ratings removed" };
}

export async function setMessage(messageId: string, action: "done" | "reopen" | "delete"): Promise<Result> {
  await requireAdmin();
  const table = db().from("messages");
  const { error } = await (action === "delete" ? table.delete() : table.update({ handled: action === "done" })).eq("id", id.parse(messageId));
  if (error) return { error: "The message could not be updated." };
  expire(null);
  return { message: action === "delete" ? "Message deleted" : action === "done" ? "Marked as done" : "Moved back to new" };
}

export async function addCourierPartner(form: FormData): Promise<Result> {
  await requireAdmin();
  const { data, error } = v.readForm(form, {
    name: z.string().trim().min(1, "Enter courier partner name.").max(100),
    phone: z.union([z.literal(""), v.phone]),
    tracking_url: z.string().trim().max(300).refine((s) => !s || /^https?:\/\//i.test(s), "Tracking URL must start with http:// or https://"),
  });
  if (error !== undefined) return { error };
  const { error: failed } = await db().from("courier_partners").insert(data);
  if (failed) {
    return { error: failed.code === "23505" ? "That courier partner already exists." : "Could not add courier partner." };
  }
  expire(null);
  return { message: `Added ${data.name}` };
}

export async function deleteCourierPartner(partnerId: string): Promise<Result> {
  await requireAdmin();
  const { error } = await db().from("courier_partners").delete().eq("id", id.parse(partnerId));
  if (error) return { error: "Could not remove courier partner." };
  expire(null);
  return { message: "Courier partner removed" };
}

export async function addAdminMyWork(form: FormData): Promise<Result> {
  await requireAdmin();
  const { data, error } = v.readForm(form, {
    name: v.name,
    phone: v.phone,
    address: z.string().trim().max(300),
    medicine_note: z.string().trim().max(500),
    courier_partner_id: z.string().trim(),
    tracking_no: z.string().trim().max(100),
    status: z.enum(myWorkStatuses),
  });
  if (error !== undefined) return { error };

  let courierId: string | null = null;
  let courierName = "";
  if (data.courier_partner_id) {
    const parsedId = id.safeParse(data.courier_partner_id);
    if (!parsedId.success) return { error: "Choose a valid courier partner." };
    const { data: partner } = await db().from("courier_partners").select("id, name").eq("id", parsedId.data).maybeSingle<{ id: string; name: string }>();
    if (!partner) return { error: "Selected courier partner was not found." };
    courierId = partner.id;
    courierName = partner.name;
  }

  const approvedAt = data.status === "approved" || data.status === "dispatched" ? new Date().toISOString() : null;
  const { error: failed } = await db().from("my_work_requests").insert({
    name: data.name,
    phone: data.phone,
    phone_digits: digits(data.phone),
    address: data.address,
    medicine_note: data.medicine_note,
    status: data.status,
    courier_partner_id: courierId,
    courier_name: courierName,
    tracking_no: data.tracking_no,
    approved_at: approvedAt,
  });
  if (failed) return { error: "Could not add entry." };
  expire(null);
  return { message: "Entry added" };
}

export async function updateMyWorkRequest(form: FormData): Promise<Result> {
  await requireAdmin();
  const { data, error } = v.readForm(form, {
    id: id,
    status: z.enum(myWorkStatuses),
    courier_partner_id: z.string().trim(),
    tracking_no: z.string().trim().max(100),
    admin_note: z.string().trim().max(300),
  });
  if (error !== undefined) return { error };

  let courierId: string | null = null;
  let courierName = "";
  if (data.courier_partner_id) {
    const parsedId = id.safeParse(data.courier_partner_id);
    if (!parsedId.success) return { error: "Choose a valid courier partner." };
    const { data: partner } = await db().from("courier_partners").select("id, name").eq("id", parsedId.data).maybeSingle<{ id: string; name: string }>();
    if (!partner) return { error: "Selected courier partner was not found." };
    courierId = partner.id;
    courierName = partner.name;
  }

  const patch: Record<string, unknown> = {
    status: data.status,
    courier_partner_id: courierId,
    courier_name: courierName,
    tracking_no: data.tracking_no,
    admin_note: data.admin_note,
  };
  if (data.status === "approved" || data.status === "dispatched") {
    patch.approved_at = new Date().toISOString();
  }

  const { error: failed } = await db().from("my_work_requests").update(patch).eq("id", data.id);
  if (failed) return { error: "Could not update request." };
  expire(null);
  return {
    message:
      data.status === "approved"
        ? "Approved & updated"
        : data.status === "dispatched"
          ? "Marked as dispatched"
          : data.status === "rejected"
            ? "Request rejected"
            : "Request updated",
  };
}

export async function deleteMyWorkRequest(requestId: string): Promise<Result> {
  await requireAdmin();
  const { error } = await db().from("my_work_requests").delete().eq("id", id.parse(requestId));
  if (error) return { error: "Could not delete entry." };
  expire(null);
  return { message: "Entry removed" };
}
