"use client";

import { useState, useTransition } from "react";
import { FormMessage } from "@/components/form-message";
import {
  addAdminMyWork,
  addCourierPartner,
  deleteCourierPartner,
  deleteMyWorkRequest,
  updateMyWorkRequest,
} from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/format";
import { myWorkStatusLabels, type CourierPartner, type MyWorkRequest, type MyWorkStatus, type Result } from "@/lib/types";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { ActionButton } from "./action-button";

const inputCls =
  "field h-9.5 w-full rounded-xl border border-pine/20 bg-white px-3 text-xs text-pine-deep placeholder:text-pine/45 focus:border-pine focus:ring-2 focus:ring-pine/10 focus:outline-none sm:text-sm";

const statusBadge: Record<MyWorkStatus, string> = {
  pending: "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/25",
  approved: "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25",
  dispatched: "bg-[#e0f2fe] text-[#075985] ring-1 ring-[#075985]/15",
  rejected: "bg-[#fdecea] text-[#8c1d13] ring-1 ring-[#8c1d13]/15",
};

export function CourierPartnersManager({ partners }: { partners: CourierPartner[] }) {
  const { pending, result, onSubmit } = useSubmit(addCourierPartner, (_, form) => form.reset());

  return (
    <section
      aria-labelledby="courier-partners-title"
      className="mb-4 rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_24px_-16px_rgb(2_79_58/0.12)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="courier-partners-title" className="text-sm font-bold tracking-tight text-pine-deep sm:text-base">
            Courier Partners ({partners.length})
          </h2>
          <p className="text-xs text-pine/65">Add your courier partners here so you can assign them when approving My Work requests.</p>
        </div>
      </div>

      {partners.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {partners.map((p) => (
            <li
              key={p.id}
              className="inline-flex items-center gap-2 rounded-full border border-pine/15 bg-mist/80 py-1 pr-1.5 pl-3 text-xs text-pine-deep"
            >
              <span className="font-semibold">{p.name}</span>
              {p.phone && <span className="text-pine/65">· {p.phone}</span>}
              <ActionButton
                action={() => deleteCourierPartner(p.id)}
                confirm={`Remove courier partner "${p.name}"?`}
                className="grid size-5 place-items-center rounded-full bg-white text-[#8c1d13] transition hover:bg-[#fdecea]"
              >
                <span aria-hidden="true">×</span>
                <span className="sr-only">Remove {p.name}</span>
              </ActionButton>
            </li>
          ))}
        </ul>
      )}

      <form method="post" onSubmit={onSubmit} className="mt-3 grid gap-2 sm:grid-cols-[1.2fr_1fr_1.4fr_auto]">
        <input type="text" name="name" required maxLength={100} placeholder="Courier partner name (e.g. DTDC, Blue Dart)" className={inputCls} />
        <input type="tel" name="phone" maxLength={25} placeholder="Partner phone (optional)" className={inputCls} />
        <input type="url" name="tracking_url" maxLength={300} placeholder="Tracking URL (optional, https://...)" className={inputCls} />
        <button type="submit" disabled={pending} className={`${button.primary} h-9.5 px-4 text-xs sm:text-sm`}>
          {pending ? "Adding…" : "+ Add Courier"}
        </button>
      </form>
      <FormMessage result={result} className="mt-2.5" />
    </section>
  );
}

export function QuickAddMyWork({ partners }: { partners: CourierPartner[] }) {
  const [open, setOpen] = useState(false);
  const { pending, result, onSubmit } = useSubmit(addAdminMyWork, (_, form) => form.reset());

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`${open ? button.outline : button.primary} h-10 px-4 text-xs sm:text-sm`}
      >
        {open ? "Close Quick Add" : "+ Add Known Person Directly"}
      </button>

      {open && (
        <form
          method="post"
          onSubmit={onSubmit}
          className="mt-3 grid gap-3 rounded-2xl border border-pine/12 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-3"
        >
          <input type="text" name="name" required maxLength={100} placeholder="Person name *" className={inputCls} />
          <input type="tel" name="phone" required maxLength={25} placeholder="Mobile number *" className={inputCls} />
          <select name="courier_partner_id" defaultValue={partners[0]?.id ?? ""} className={inputCls}>
            <option value="">Select courier partner…</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input type="text" name="address" maxLength={300} placeholder="Delivery address (optional)" className={inputCls} />
          <input type="text" name="medicine_note" maxLength={500} placeholder="Retail medicine / note (optional)" className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" name="tracking_no" maxLength={100} placeholder="Tracking # (optional)" className={inputCls} />
            <select name="status" defaultValue="approved" className={inputCls}>
              <option value="approved">Approved</option>
              <option value="dispatched">Dispatched</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2 lg:col-span-3">
            <FormMessage result={result} />
            <button type="submit" disabled={pending} className={`${button.primary} ml-auto h-9.5 px-5 text-xs sm:text-sm`}>
              {pending ? "Saving…" : "Save & Approve"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function MyWorkRowControls({
  row,
  partners,
  compact = false,
}: {
  row: MyWorkRequest;
  partners: CourierPartner[];
  compact?: boolean;
}) {
  const [courierId, setCourierId] = useState(row.courier_partner_id ?? "");
  const [trackingNo, setTrackingNo] = useState(row.tracking_no);
  const [adminNote, setAdminNote] = useState(row.admin_note);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Result>({});

  const submitStatus = (nextStatus: MyWorkStatus) => {
    setResult({});
    start(async () => {
      const form = new FormData();
      form.set("id", row.id);
      form.set("status", nextStatus);
      form.set("courier_partner_id", courierId);
      form.set("tracking_no", trackingNo);
      form.set("admin_note", adminNote);
      const res = await updateMyWorkRequest(form).catch(() => ({ error: "Update failed." }));
      setResult(res);
    });
  };

  return (
    <div className={compact ? "space-y-2.5" : "space-y-2"}>
      <div className={`grid gap-2 ${compact ? "sm:grid-cols-2" : "grid-cols-1 xl:grid-cols-2"}`}>
        <select
          aria-label={`Courier partner for ${row.name}`}
          value={courierId}
          onChange={(e) => setCourierId(e.target.value)}
          className={inputCls}
        >
          <option value="">
            {row.courier_name && !partners.some((p) => p.id === courierId)
              ? `${row.courier_name} (saved)`
              : "Assign courier partner…"}
          </option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          aria-label={`Tracking number for ${row.name}`}
          value={trackingNo}
          onChange={(e) => setTrackingNo(e.target.value)}
          maxLength={100}
          placeholder="Tracking # (optional)"
          className={inputCls}
        />
      </div>

      <input
        type="text"
        aria-label={`Admin note for ${row.name}`}
        value={adminNote}
        onChange={(e) => setAdminNote(e.target.value)}
        maxLength={300}
        placeholder="Dispatch / medicine note (optional)"
        className={inputCls}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {row.status !== "approved" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => submitStatus("approved")}
            className={`${button.primary} h-8.5 px-3 text-xs`}
          >
            {pending ? "…" : "Approve"}
          </button>
        )}
        {row.status !== "dispatched" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => submitStatus("dispatched")}
            className="inline-flex h-8.5 items-center justify-center rounded-full bg-[#0284c7] px-3 text-xs font-semibold text-white transition hover:bg-[#0369a1] disabled:opacity-60"
          >
            {pending ? "…" : "Dispatch"}
          </button>
        )}
        {(row.status === "approved" || row.status === "dispatched") && (
          <button
            type="button"
            disabled={pending}
            onClick={() => submitStatus(row.status)}
            className={`${button.outline} h-8.5 border-pine/25 bg-white px-3 text-xs`}
          >
            Save
          </button>
        )}
        {row.status !== "rejected" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => submitStatus("rejected")}
            className="h-8.5 rounded-full px-3 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] disabled:opacity-60"
          >
            Reject
          </button>
        )}
        <ActionButton
          action={() => deleteMyWorkRequest(row.id)}
          confirm={`Delete entry for ${row.name}?`}
          className="h-8.5 rounded-full px-2.5 text-xs font-semibold text-pine/60 transition hover:bg-mist hover:text-[#8c1d13]"
        >
          Delete
        </ActionButton>
      </div>

      {result.error && <p className="text-xs font-semibold text-[#8c1d13]">{result.error}</p>}
      {result.message && <p className="text-xs font-semibold text-leaf">{result.message}</p>}
    </div>
  );
}

export function MyWorkStatusPill({ row }: { row: MyWorkRequest }) {
  return (
    <div className="space-y-1">
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge[row.status]}`}>
        {myWorkStatusLabels[row.status]}
      </span>
      <p className="text-[11px] text-pine/60">{formatDateTime(row.created_at)}</p>
    </div>
  );
}
