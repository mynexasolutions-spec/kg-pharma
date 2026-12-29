"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDate, money } from "@/lib/format";
import type { CustomerRow } from "@/lib/server/admin";
import { button } from "@/lib/ui";
import { ADMIN_EASE, AdminFade, AdminStagger, AdminStaggerItem } from "./motion";
import { ConsumerApproveButton, DeleteCustomerButton, RoleButton } from "./row-actions";

function initials(name: string, email: string) {
  const src = (name || email).trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "C";
}

function AccountBadges({ c, isMe }: { c: CustomerRow; isMe: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {c.role === "admin" && (
        <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-[#854d0e] ring-1 ring-amber/30">
          {isMe ? "Admin (You)" : "Admin"}
        </span>
      )}
      {c.account_type === "consumer" ? (
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
            c.consumer_approved
              ? "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25"
              : "bg-[#fff4de] text-[#854d0e] ring-1 ring-amber/30"
          }`}
        >
          {c.consumer_approved ? "Consumer · Approved" : "Consumer · Pending"}
        </span>
      ) : c.account_type === "doctor" ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-bold text-[#075985] ring-1 ring-[#0284c7]/25">
          <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.5 3v6a4.5 4.5 0 0 0 9 0V3M6 3h3M12 3h3M9 13.5V16a4.5 4.5 0 0 0 9 0v-3.5" />
            <circle cx="18" cy="10.5" r="2" />
          </svg>
          Doctor / Clinic
        </span>
      ) : (
        c.shop_name && (
          <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-leaf ring-1 ring-leaf/20">
            Shop
          </span>
        )
      )}
      {c.orders >= 2 && (
        <span className="rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-bold text-[#075985]">
          Repeat
        </span>
      )}
    </div>
  );
}

function InfoItem({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="rounded-xl border border-pine/8 bg-mist/60 px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-pine/55">{label}</p>
      {href && value ? (
        <a href={href} className="mt-0.5 block break-words text-sm font-semibold text-leaf underline-offset-4 hover:underline">
          {value}
        </a>
      ) : (
        <p className="mt-0.5 break-words text-sm font-semibold text-pine-deep">{value || "—"}</p>
      )}
    </div>
  );
}

export function CustomersList({ rows, myId }: { rows: CustomerRow[]; myId: string }) {
  const [selected, setSelected] = useState<CustomerRow | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  // Keep selected customer fresh if router refreshes after approve/role change
  const active = selected ? rows.find((r) => r.id === selected.id) ?? selected : null;

  return (
    <>
      {/* Desktop Modern Table */}
      <AdminFade delay={0.08} className="hidden md:block">
        <div className="overflow-hidden rounded-2xl border border-pine/10 bg-white shadow-[0_1px_2px_rgb(2_79_58/0.04),0_10px_28px_-16px_rgb(2_79_58/0.12)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm" aria-label="Customers">
              <thead className="border-b border-pine/10 bg-mist/85 text-xs uppercase tracking-wider text-pine/70">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Customer / Shop</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Contact</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Orders &amp; Spent</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Joined</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Details</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pine/8">
                {rows.map((c) => {
                  const hasDocs = Boolean(c.licence_photo || c.shop_photo || c.licence_no_1 || c.gst_number);
                  return (
                    <tr key={c.id} className="group transition-colors hover:bg-mint/45">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid size-10 shrink-0 place-items-center rounded-2xl text-xs font-bold ${
                              c.role === "admin" ? "bg-pine text-white" : "bg-mint text-pine ring-1 ring-leaf/20"
                            }`}
                          >
                            {initials(c.clinic_name || c.shop_name || c.name, c.email)}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelected(c)}
                              className="block max-w-60 truncate text-left font-bold text-pine-deep underline-offset-4 hover:text-leaf hover:underline"
                            >
                              {c.clinic_name || c.shop_name || c.name || "No name"}
                            </button>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <AccountBadges c={c} isMe={c.id === myId} />
                              {c.doctor_name && (
                                <span className="truncate text-xs text-pine/65">{c.doctor_name}</span>
                              )}
                              {c.shop_owner_name && (
                                <span className="truncate text-xs text-pine/65">Owner: {c.shop_owner_name}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-pine-deep">{c.phone || c.email || "—"}</p>
                        <p className="max-w-56 truncate text-xs text-pine/65">
                          {[c.phone && c.email, c.city].filter(Boolean).join(" · ") || "No extra contact"}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <b className="text-sm font-bold tabular-nums text-pine-deep">{money(c.spent)}</b>
                          {c.orders ? (
                            <Link
                              href={`/admin/orders?q=${encodeURIComponent(c.email || c.phone)}`}
                              className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-pine transition hover:bg-pine hover:text-white"
                            >
                              {c.orders} {c.orders === 1 ? "order" : "orders"}
                            </Link>
                          ) : (
                            <span className="text-xs text-pine/45">0 orders</span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-pine/75">
                        {formatDate(c.created_at)}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
                          className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-pine/20 bg-white px-3 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint"
                        >
                          <svg viewBox="0 0 24 24" className="size-3.5 text-leaf" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          <span>View Details</span>
                          {hasDocs && <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {c.account_type === "consumer" && (
                            <ConsumerApproveButton id={c.id} name={c.name || c.phone} approved={c.consumer_approved} />
                          )}
                          {c.id !== myId && (
                            <RoleButton id={c.id} name={c.name || c.email} admin={c.role === "admin"} />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </AdminFade>

      {/* Mobile & Small Tablet Modern Cards */}
      <AdminStagger className="grid gap-3 md:hidden">
        {rows.map((c) => (
          <AdminStaggerItem key={c.id}>
            <div className="rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)]">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(c)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-2xl text-xs font-bold ${
                      c.role === "admin" ? "bg-pine text-white" : "bg-mint text-pine ring-1 ring-leaf/20"
                    }`}
                  >
                    {initials(c.clinic_name || c.shop_name || c.name, c.email)}
                  </span>
                  <div className="min-w-0">
                    <b className="block truncate text-sm font-bold text-pine-deep">{c.clinic_name || c.shop_name || c.name || "No name"}</b>
                    <span className="block truncate text-xs text-pine/70">{c.phone || c.email || "No contact"}</span>
                  </div>
                </button>
                <AccountBadges c={c} isMe={c.id === myId} />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-mist/75 px-3 py-2 text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-pine/70">
                    {c.orders} {c.orders === 1 ? "order" : "orders"}
                  </span>
                  <b className="tabular-nums text-pine-deep">{money(c.spent)}</b>
                </div>
                <span className="text-pine/60">{formatDate(c.created_at)}</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(c)}
                  className={`${button.outline} h-9 flex-1 border-pine/25 bg-white px-3 text-xs`}
                >
                  View Full Details
                </button>
                {c.account_type === "consumer" && (
                  <ConsumerApproveButton id={c.id} name={c.name || c.phone} approved={c.consumer_approved} />
                )}
                {c.id !== myId && <RoleButton id={c.id} name={c.name || c.email} admin={c.role === "admin"} />}
              </div>
            </div>
          </AdminStaggerItem>
        ))}
      </AdminStagger>

      {/* Responsive Customer Details Popup Modal */}
      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="customer-modal-title">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-pine-deep/55 backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.22, ease: ADMIN_EASE }}
              className="relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-pine/15 bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl"
            >
              {/* Popup Header */}
              <div className="flex items-start justify-between gap-3 border-b border-pine/10 bg-mist/60 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl text-sm font-bold ${
                      active.role === "admin" ? "bg-pine text-white" : "bg-mint text-pine ring-1 ring-leaf/25"
                    }`}
                  >
                    {initials(active.clinic_name || active.shop_name || active.name, active.email)}
                  </span>
                  <div className="min-w-0">
                    <h2 id="customer-modal-title" className="truncate text-lg font-bold tracking-tight text-pine-deep sm:text-xl">
                      {active.clinic_name || active.shop_name || active.name || "Customer Details"}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <AccountBadges c={active} isMe={active.id === myId} />
                      <span className="text-xs text-pine/60">Joined {formatDate(active.created_at)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close customer details"
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-pine/15 bg-white text-pine transition hover:bg-mint"
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              {/* Popup Body */}
              <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                {/* Summary Metric Divs */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-pine/10 bg-mint/50 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-pine/65">Orders</p>
                    <p className="mt-0.5 text-lg font-bold tabular-nums text-pine-deep">{active.orders}</p>
                  </div>
                  <div className="rounded-2xl border border-pine/10 bg-mint/50 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-pine/65">Total Spent</p>
                    <p className="mt-0.5 text-lg font-bold tabular-nums text-pine-deep">{money(active.spent)}</p>
                  </div>
                  <div className="rounded-2xl border border-pine/10 bg-mint/50 p-3 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-pine/65">Portal</p>
                    <p className="mt-0.5 text-sm font-bold text-pine-deep capitalize">
                      {active.account_type === "consumer"
                        ? "Consumer"
                        : active.account_type === "doctor"
                          ? "Doctor / Clinic"
                          : "Store / Shop"}
                    </p>
                  </div>
                </div>

                {/* Contact & Address Div */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-leaf">Contact &amp; Address</h3>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <InfoItem label="Full Name" value={active.name} />
                    <InfoItem
                      label="Phone / Contact"
                      value={active.phone}
                      href={active.phone ? `tel:${active.phone.replace(/[^\d+]/g, "")}` : undefined}
                    />
                    <InfoItem
                      label="Email"
                      value={active.email}
                      href={active.email ? `mailto:${active.email}` : undefined}
                    />
                    <InfoItem label="City" value={active.city} />
                    <div className="sm:col-span-2">
                      <InfoItem label="Address" value={active.street} />
                    </div>
                  </div>
                </div>

                {/* Doctor & Clinic Div (when Doctor account) */}
                {(active.account_type === "doctor" || active.clinic_name || active.doctor_name) && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-leaf">Doctor &amp; Clinic Details</h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <InfoItem label="Name of Clinic" value={active.clinic_name} />
                      <InfoItem label="Name of Doctor" value={active.doctor_name || active.name} />
                    </div>
                  </div>
                )}

                {/* Shop & Licence Div (for Shop accounts or when populated) */}
                {(active.account_type === "shop" || active.shop_name || active.licence_no_1 || active.gst_number) && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-leaf">Shop &amp; Licence Details</h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <InfoItem label="Shop Name" value={active.shop_name} />
                      <InfoItem label="Shop Owner Name" value={active.shop_owner_name} />
                      <InfoItem label="Licence No. 1" value={active.licence_no_1} />
                      <InfoItem label="Licence No. 2" value={active.licence_no_2} />
                      <div className="sm:col-span-2">
                        <InfoItem label="GST No." value={active.gst_number} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Uploaded Photos Div */}
                {(active.licence_photo || active.shop_photo) && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-leaf">Uploaded Documents</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {active.licence_photo && (
                        <a
                          href={active.licence_photo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group block overflow-hidden rounded-2xl border border-pine/15 bg-mist p-2 transition hover:border-leaf"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                            <Image src={active.licence_photo.url} alt="Shop licence" fill sizes="320px" className="object-contain transition duration-300 group-hover:scale-105" />
                          </div>
                          <p className="mt-2 flex items-center justify-between px-1 text-xs font-semibold text-pine-deep">
                            <span>Shop Licence Photo</span>
                            <span className="text-leaf group-hover:underline">Open ↗</span>
                          </p>
                        </a>
                      )}
                      {active.shop_photo && (
                        <a
                          href={active.shop_photo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group block overflow-hidden rounded-2xl border border-pine/15 bg-mist p-2 transition hover:border-leaf"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                            <Image src={active.shop_photo.url} alt="Shop photo" fill sizes="320px" className="object-contain transition duration-300 group-hover:scale-105" />
                          </div>
                          <p className="mt-2 flex items-center justify-between px-1 text-xs font-semibold text-pine-deep">
                            <span>Shop Photo</span>
                            <span className="text-leaf group-hover:underline">Open ↗</span>
                          </p>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Popup Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-pine/10 bg-mist/60 px-5 py-3.5 sm:px-6">
                <div className="flex flex-wrap items-center gap-2">
                  {active.orders > 0 && (
                    <Link
                      href={`/admin/orders?q=${encodeURIComponent(active.email || active.phone)}`}
                      className={`${button.outline} h-9 border-pine/25 bg-white px-3.5 text-xs sm:text-sm`}
                    >
                      View Orders ({active.orders}) →
                    </Link>
                  )}
                  {active.account_type === "consumer" && (
                    <ConsumerApproveButton id={active.id} name={active.name || active.phone} approved={active.consumer_approved} />
                  )}
                  {active.id !== myId && (
                    <>
                      <RoleButton id={active.id} name={active.name || active.email} admin={active.role === "admin"} />
                      <DeleteCustomerButton
                        id={active.id}
                        name={active.shop_name || active.name || active.email || active.phone}
                        onDeleted={() => setSelected(null)}
                      />
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="ml-auto h-9 rounded-full bg-pine px-4 text-xs font-semibold text-white transition hover:bg-pine-deep sm:text-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
