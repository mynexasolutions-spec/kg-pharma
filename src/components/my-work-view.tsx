"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { registerConsumer, signIn, signOut } from "@/lib/actions/account";
import { lookupMyWorkStatus, type MyWorkStatusView } from "@/lib/actions/shop";
import { formatDateTime } from "@/lib/format";
import { syncSession, useStore } from "@/lib/store";
import { myWorkStatusLabels, type MyWorkStatus } from "@/lib/types";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { Field, PasswordField, phoneProps } from "./field";
import { FormMessage } from "./form-message";
import { Icon } from "./icons";

const statusTone: Record<MyWorkStatus, string> = {
  pending: "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/25",
  approved: "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25",
  dispatched: "bg-[#e0f2fe] text-[#075985] ring-1 ring-[#075985]/15",
  rejected: "bg-[#fdecea] text-[#8c1d13] ring-1 ring-[#8c1d13]/15",
};

const steps = [
  {
    n: "1",
    title: "Consumer Registration",
    text: "Direct consumers register with Name, Address, Contact No., and a password.",
  },
  {
    n: "2",
    title: "Admin Approval",
    text: "Admin reviews and approves your consumer account before ordering is unlocked.",
  },
  {
    n: "3",
    title: "Prepaid Orders Only (No COD)",
    text: "Once approved, Consumer Portal orders are accepted via Prepaid payment only.",
  },
];

export function MyWorkView() {
  const router = useRouter();
  const { ready, user } = useStore();
  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [signingOut, setSigningOut] = useState(false);

  const [lookupPending, startLookup] = useTransition();
  const [lookupError, setLookupError] = useState("");
  const [lookupRows, setLookupRows] = useState<MyWorkStatusView[] | null>(null);

  const regForm = useSubmit(registerConsumer, async (_, form) => {
    form.reset();
    await syncSession();
    router.refresh();
  });

  const loginForm = useSubmit(signIn, async (_, form) => {
    form.reset();
    await syncSession();
    router.refresh();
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

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    await syncSession();
    setSigningOut(false);
    router.refresh();
  };

  const isConsumer = ready && user?.account_type === "consumer";

  return (
    <div className="grid items-start gap-6 pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
      {/* Left: Consumer Portal Status (when signed in as Consumer) OR Consumer Registration / Login */}
      <section
        aria-labelledby="my-work-portal-title"
        className="rounded-3xl border border-pine/12 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_18px_42px_-22px_rgba(1,60,44,0.2)] sm:p-8"
      >
        {isConsumer && user ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-pine/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-leaf ring-1 ring-leaf/20">
                  Direct Consumer Portal
                </span>
                <h2 id="my-work-portal-title" className="mt-2 text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">
                  Welcome, {user.name || "Consumer"}
                </h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  user.consumer_approved
                    ? "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25"
                    : "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/30"
                }`}
              >
                <span
                  className={`size-2 rounded-full ${user.consumer_approved ? "bg-leaf" : "bg-amber"}`}
                  aria-hidden="true"
                />
                {user.consumer_approved ? "Approved for Ordering" : "Pending Admin Approval"}
              </span>
            </div>

            {user.consumer_approved ? (
              <div className="rounded-2xl border border-leaf/25 bg-mint/70 p-4 text-sm text-pine-deep">
                <p className="font-bold text-pine">Your consumer account is approved!</p>
                <p className="mt-1 text-xs leading-relaxed text-pine/80 sm:text-sm">
                  You can now place orders from the Consumer Portal. Please note: <b>Cash on Delivery (COD) is not available</b> — only <b>Prepaid orders</b> are accepted.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber/35 bg-cream p-4 text-sm text-[#78350f]">
                <p className="font-bold">Waiting for Admin Approval</p>
                <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                  Your registration has been submitted. Once the admin approves your account, ordering will be unlocked (Prepaid only — no COD).
                </p>
              </div>
            )}

            <dl className="grid gap-3 rounded-2xl border border-pine/10 bg-mist/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-pine/60">Name</dt>
                <dd className="font-bold text-pine-deep">{user.name || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-pine/60">Contact No.</dt>
                <dd className="font-bold text-pine-deep">{user.phone || "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-pine/60">Address</dt>
                <dd className="font-medium text-pine-deep">{user.street || "—"}</dd>
              </div>
              {user.email && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-pine/60">Email</dt>
                  <dd className="font-medium text-pine-deep">{user.email}</dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap items-center gap-3">
              {user.consumer_approved && (
                <Link href="/shop" className={`${button.primary} h-11 px-6`}>
                  <span>Browse Medicines</span>
                  <Icon name="arrow" className="size-4" />
                </Link>
              )}
              <Link href="/account#orders" className={`${button.outline} h-11 border-pine/25 px-5`}>
                My Orders
              </Link>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="ml-auto h-11 rounded-full px-4 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] sm:text-sm"
              >
                {signingOut ? "Signing out…" : "Sign Out"}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-leaf ring-1 ring-leaf/20">
                  Direct Consumer Portal
                </span>
                <h2 id="my-work-portal-title" className="mt-2 text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">
                  {authTab === "register" ? "Consumer Registration" : "Consumer Sign In"}
                </h2>
                <p className="mt-1 text-xs text-pine/70 sm:text-sm">
                  {authTab === "register"
                    ? "Enter your Name, Address & Contact No. to register. Orders unlock after admin approval (Prepaid only)."
                    : "Sign in with your Contact No. or Email to check approval and place prepaid orders."}
                </p>
              </div>
            </div>

            <nav aria-label="Consumer portal mode" className="mt-4 grid grid-cols-2 rounded-xl bg-mist p-1 ring-1 ring-pine/10">
              {[
                { id: "register" as const, label: "Create Consumer Account" },
                { id: "login" as const, label: "Consumer Sign In" },
              ].map((t) => {
                const active = authTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAuthTab(t.id)}
                    className={`h-10 rounded-lg text-xs font-semibold transition-colors sm:text-sm ${
                      active ? "bg-pine text-white shadow-xs" : "text-pine/75 hover:text-pine-deep"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>

            {authTab === "register" ? (
              <form method="post" onSubmit={regForm.onSubmit} className="mt-5 grid gap-4">
                <input type="hidden" name="next" value="/my-work" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Name"
                    name="name"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Your full name"
                  />
                  <Field
                    label="Contact No."
                    name="phone"
                    required
                    placeholder="+91 98XXX XXXXX"
                    {...phoneProps}
                  />
                </div>

                <Field
                  label="Address"
                  name="street"
                  required
                  minLength={3}
                  maxLength={300}
                  autoComplete="street-address"
                  placeholder="House / Flat, Street, Area, City & Pincode"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                  <PasswordField
                    label="Password"
                    name="password"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                  />
                </div>

                <FormMessage result={regForm.result} />

                <button type="submit" disabled={regForm.pending} className={`${button.primary} h-12 w-full shadow-xs sm:w-fit sm:px-8`}>
                  {regForm.pending ? "Registering…" : "Register Consumer Account"}
                  {!regForm.pending && <Icon name="arrow" className="size-4" />}
                </button>
              </form>
            ) : (
              <form method="post" onSubmit={loginForm.onSubmit} className="mt-5 grid gap-4">
                <input type="hidden" name="next" value="/my-work" />
                <Field
                  label="Contact No. or Email"
                  name="email"
                  required
                  maxLength={200}
                  placeholder="Enter your contact number or email"
                />
                <PasswordField
                  label="Password"
                  name="password"
                  required
                  maxLength={72}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                />
                <FormMessage result={loginForm.result} />
                <button type="submit" disabled={loginForm.pending} className={`${button.primary} h-12 w-full shadow-xs sm:w-fit sm:px-8`}>
                  {loginForm.pending ? "Signing in…" : "Sign In to MY WORK"}
                  {!loginForm.pending && <Icon name="arrow" className="size-4" />}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Right: Portal Rules & Courier Status Lookup */}
      <div className="space-y-5">
        <section aria-label="How MY WORK works" className="rounded-3xl border border-pine/10 bg-mist p-5 sm:p-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-leaf">Consumer Portal Rules</h3>
          <ol className="mt-3.5 space-y-3.5">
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
          <div className="mt-4 rounded-2xl border border-amber/30 bg-cream px-3.5 py-2.5 text-xs font-semibold text-[#78350f]">
            Note: Cash on Delivery (COD) is disabled for all Consumer Portal accounts. Only Prepaid orders are accepted.
          </div>
        </section>

        <section aria-labelledby="my-work-status-title" className="rounded-3xl border border-pine/12 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_14px_34px_-20px_rgba(1,60,44,0.16)] sm:p-6">
          <h2 id="my-work-status-title" className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
            Check Courier Dispatch Status
          </h2>
          <p className="mt-1 text-xs text-pine/70 sm:text-sm">
            Track any retail courier dispatch assigned to your mobile number.
          </p>

          <form method="post" onSubmit={handleLookup} className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <Field
                label="Contact No."
                name="phone"
                required
                placeholder="Enter mobile number"
                {...phoneProps}
              />
            </div>
            <button type="submit" disabled={lookupPending} className={`${button.primary} h-12 shrink-0 px-5`}>
              {lookupPending ? "Checking…" : "Check"}
            </button>
          </form>

          {lookupError && <FormMessage result={{ error: lookupError }} className="mt-3" />}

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
                  </div>
                ))
              ) : (
                <p className="rounded-2xl border border-dashed border-pine/20 bg-mist/60 p-4 text-center text-xs text-pine/75">
                  No courier dispatch entry found for that number.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
