"use client";

import { useState, useTransition, type FormEvent } from "react";
import { lookupMyWorkStatus, submitMyWork, type MyWorkStatusView } from "@/lib/actions/shop";
import { formatDateTime } from "@/lib/format";
import { myWorkStatusLabels, type MyWorkStatus } from "@/lib/types";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { Field, phoneProps } from "./field";
import { FormMessage } from "./form-message";
import { Icon } from "./icons";

const area =
  "field mt-1.5 block w-full rounded-xl border border-pine/25 bg-white p-3.5 text-base font-normal text-pine shadow-2xs transition placeholder:text-pine/40 focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none sm:text-[17px]";

const statusTone: Record<MyWorkStatus, string> = {
  pending: "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/25",
  approved: "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25",
  dispatched: "bg-[#e0f2fe] text-[#075985] ring-1 ring-[#075985]/15",
  rejected: "bg-[#fdecea] text-[#8c1d13] ring-1 ring-[#8c1d13]/15",
};

const steps = [
  { n: "1", title: "Submit Name & Mobile", text: "Enter your name and mobile number (plus optional address or medicine note)." },
  { n: "2", title: "Admin Approval", text: "We review and approve your request for retail medicine dispatch." },
  { n: "3", title: "Courier Partner Assigned", text: "Our courier partner and tracking details are added right to your request." },
];

export function MyWorkView() {
  const [lastPhone, setLastPhone] = useState("");
  const [lookupPending, startLookup] = useTransition();
  const [lookupError, setLookupError] = useState("");
  const [lookupRows, setLookupRows] = useState<MyWorkStatusView[] | null>(null);

  const { pending, result, onSubmit } = useSubmit(submitMyWork, (_, form) => {
    const submittedPhone = String(new FormData(form).get("phone") ?? "").trim();
    if (submittedPhone) setLastPhone(submittedPhone);
    form.reset();
  });

  const handleLookup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setLookupError("");
    startLookup(async () => {
      try {
        const res = await lookupMyWorkStatus(data);
        if (res.error) {
          setLookupError(res.error);
          setLookupRows(null);
        } else {
          setLookupRows(res.rows ?? []);
        }
      } catch {
        setLookupError("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <div className="grid items-start gap-6 pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
      {/* Left: Submit Name & Mobile Form */}
      <section aria-labelledby="my-work-form-title" className="rounded-3xl border border-pine/12 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_18px_42px_-22px_rgba(1,60,44,0.2)] sm:p-8">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mint text-leaf ring-1 ring-leaf/15" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Zm-7.5 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
            </svg>
          </span>
          <div>
            <h2 id="my-work-form-title" className="text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">
              Retail Dispatch Request
            </h2>
            <p className="mt-1 text-xs text-pine/70 sm:text-sm">
              Enter your name and mobile number. Once approved, we assign a courier partner for your delivery.
            </p>
          </div>
        </div>

        <form method="post" onSubmit={onSubmit} className="mt-5 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Your name"
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              placeholder="Enter full name"
            />
            <Field
              label="Mobile number"
              name="phone"
              required
              placeholder="+91 98XXX XXXXX"
              {...phoneProps}
            />
          </div>

          <Field
            label="Delivery address"
            name="address"
            maxLength={300}
            autoComplete="street-address"
            placeholder="House/Shop, street, city & pincode"
          />

          <label className="block text-[15px] font-semibold text-pine-deep sm:text-base">
            <span>
              Medicine / Retail note <span className="font-normal text-pine/60">(optional)</span>
            </span>
            <textarea
              name="medicine_note"
              maxLength={500}
              rows={3}
              placeholder="Medicine names, quantity, or any delivery instruction..."
              className={area}
            />
          </label>

          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <FormMessage result={result} />

          <button type="submit" disabled={pending} className={`${button.primary} h-12 w-full shadow-xs sm:w-fit sm:px-8`}>
            {pending ? "Submitting…" : "Submit for Approval"}
            {!pending && <Icon name="arrow" className="size-4" />}
          </button>
        </form>
      </section>

      {/* Right: Check Status + How It Works */}
      <div className="space-y-5">
        <section aria-labelledby="my-work-status-title" className="rounded-3xl border border-pine/12 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_14px_34px_-20px_rgba(1,60,44,0.16)] sm:p-6">
          <h2 id="my-work-status-title" className="text-lg font-bold tracking-tight text-pine-deep sm:text-xl">
            Check Approval &amp; Courier
          </h2>
          <p className="mt-1 text-xs text-pine/70 sm:text-sm">
            Enter your mobile number to see if your request is approved and view your assigned courier partner.
          </p>

          <form method="post" onSubmit={handleLookup} className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <Field
                label="Mobile number"
                name="phone"
                required
                key={lastPhone}
                defaultValue={lastPhone}
                placeholder="Enter submitted mobile number"
                {...phoneProps}
              />
            </div>
            <button type="submit" disabled={lookupPending} className={`${button.primary} h-12 shrink-0 px-5`}>
              {lookupPending ? "Checking…" : "Check Status"}
            </button>
          </form>

          {lookupError && <FormMessage result={{ error: lookupError }} className="mt-4" />}

          {lookupRows !== null && (
            <div className="mt-4 space-y-2.5">
              {lookupRows.length ? (
                lookupRows.map((row) => (
                  <div key={row.id} className="rounded-2xl border border-pine/12 bg-mist/70 p-3.5 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <b className="text-pine-deep">{row.name}</b>
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusTone[row.status]}`}>
                        {myWorkStatusLabels[row.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-pine/65">Submitted {formatDateTime(row.created_at)}</p>

                    {(row.courier_name || row.tracking_no) && (
                      <div className="mt-2.5 rounded-xl border border-pine/10 bg-white p-2.5 text-xs">
                        <p className="font-semibold text-pine-deep">
                          Courier Partner: <span className="text-leaf">{row.courier_name || "Assigned"}</span>
                        </p>
                        {row.courier_phone && (
                          <p className="mt-0.5 text-pine/75">
                            Contact:{" "}
                            <a href={`tel:${row.courier_phone.replace(/[^\d+]/g, "")}`} className="font-semibold text-pine underline-offset-4 hover:underline">
                              {row.courier_phone}
                            </a>
                          </p>
                        )}
                        {row.tracking_no && (
                          <p className="mt-0.5 text-pine/75">
                            Tracking No: <b className="text-pine-deep">{row.tracking_no}</b>
                          </p>
                        )}
                        {row.courier_tracking_url && (
                          <a
                            href={row.courier_tracking_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 font-semibold text-leaf underline-offset-4 hover:underline"
                          >
                            Track shipment →
                          </a>
                        )}
                      </div>
                    )}

                    {row.admin_note && (
                      <p className="mt-2 text-xs text-pine/80">
                        <b>Note:</b> {row.admin_note}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="rounded-2xl border border-dashed border-pine/20 bg-mist/60 p-4 text-center text-xs text-pine/75 sm:text-sm">
                  No request found for that mobile number yet.
                </p>
              )}
            </div>
          )}
        </section>

        <section aria-label="How My Work works" className="rounded-3xl border border-pine/10 bg-mist p-5 sm:p-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-leaf">How it works</h3>
          <ol className="mt-3.5 space-y-3">
            {steps.map((s) => (
              <li key={s.n} className="flex items-start gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-pine text-xs font-bold text-white">
                  {s.n}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-pine-deep">{s.title}</p>
                  <p className="text-xs leading-relaxed text-pine/75">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
