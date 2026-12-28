"use client";

import { motion } from "motion/react";
import { useState, type CSSProperties } from "react";
import { saveAnnouncement } from "@/lib/actions/admin";
import { notify } from "@/lib/store";
import { useSubmit } from "@/lib/use-submit";
import { FormMessage } from "../form-message";
import { saveButton } from "./fields";
import { ADMIN_EASE } from "./motion";
import { Card } from "./ui";

const presets = [
  { label: "Very Slow (55s)", value: 55 },
  { label: "Smooth Slow (42s)", value: 42 },
  { label: "Medium (26s)", value: 26 },
  { label: "Fast (16s)", value: 16 },
];

export function AnnouncementForm({
  initialText,
  initialSpeed,
}: {
  initialText: string;
  initialSpeed: number | null;
}) {
  const [text, setText] = useState(initialText);
  const [speed, setSpeed] = useState<string>(initialSpeed ? String(initialSpeed) : "42");
  const { pending, result, onSubmit } = useSubmit(saveAnnouncement, (r) => {
    if (r.message) notify(r.message);
  });

  const numericSpeed = Math.min(90, Math.max(10, Number(speed) || 42));

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      {/* Live Storefront Preview */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: ADMIN_EASE }}
      >
        <Card title="Live Storefront Preview" subtitle="Exact smooth right-to-left ticker shown at the top of every store page">
          {text.trim() ? (
            <div
              style={{ "--marquee-duration": `${numericSpeed}s` } as CSSProperties}
              className="marquee-wrap relative overflow-hidden rounded-2xl border border-leaf/20 bg-linear-to-r from-mint via-[#f7fff9] to-cream py-2.5 shadow-2xs sm:rounded-full"
            >
              <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
                <div className="marquee-rtl flex w-max items-center">
                  {[0, 1].map((half) => (
                    <div key={half} className="flex shrink-0 items-center">
                      {[0, 1, 2, 3].map((copy) => (
                        <span key={copy} className="flex shrink-0 items-center gap-3 pr-8 text-xs font-semibold text-pine-deep sm:text-sm">
                          <span className="size-2 shrink-0 rounded-full bg-leaf" />
                          <span className="whitespace-nowrap">{text.trim()}</span>
                          <span className="text-amber" aria-hidden="true">✦</span>
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-pine/20 bg-mist/60 px-4 py-4 text-center text-xs font-medium text-pine/65">
              Announcement bar is currently hidden on the storefront. Enter text below to show it.
            </div>
          )}
        </Card>
      </motion.div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <Card title="Announcement Message" subtitle="Promotions, delivery notices, or seasonal updates">
            <label className="block text-xs font-semibold text-pine-deep sm:text-sm">
              Announcement text
              <textarea
                name="announcement"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={250}
                rows={3}
                placeholder="e.g. Free delivery on orders over ₹499 · Use WELCOME25 for 25% off your first order!"
                className="field mt-1.5 block w-full rounded-xl border border-pine/20 bg-white p-3 text-sm font-normal leading-relaxed text-pine shadow-2xs transition focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none sm:text-base"
              />
            </label>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-pine/65">
              <span>Leave empty to hide the announcement bar from customers.</span>
              <span className="tabular-nums font-medium">{text.length} / 250</span>
            </div>
            {text && (
              <button
                type="button"
                onClick={() => setText("")}
                className="mt-3 inline-flex h-8 items-center rounded-full border border-[#8c1d13]/20 bg-[#fdecea]/50 px-3 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea]"
              >
                Clear &amp; hide bar
              </button>
            )}
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <Card title="Ticker Speed" subtitle="Control how slowly the banner scrolls from right to left">
            <label className="block text-xs font-semibold text-pine-deep sm:text-sm">
              Loop duration (seconds)
              <input
                type="number"
                name="announcement_speed"
                min={10}
                max={90}
                step={1}
                value={speed}
                onChange={(e) => setSpeed(e.target.value)}
                className="field mt-1.5 block h-10 w-full rounded-xl border border-pine/20 bg-white px-3 text-sm font-normal text-pine shadow-2xs transition focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none"
              />
            </label>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {presets.map((p) => {
                const active = Number(speed) === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setSpeed(String(p.value))}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "border-pine bg-pine text-white"
                        : "border-pine/15 bg-mist text-pine hover:border-pine/35 hover:bg-mint"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <FormMessage result={{ error: result.error }} />

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <span className="hidden text-xs font-medium text-pine/65 sm:inline">
          Changes appear immediately across all storefront pages
        </span>
        <button type="submit" disabled={pending} className={`${saveButton} w-full sm:w-auto`}>
          {pending ? "Saving…" : "Save Announcement"}
        </button>
      </div>
    </form>
  );
}
