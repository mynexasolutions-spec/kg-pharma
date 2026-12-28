"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { saveSettings } from "@/lib/actions/admin";
import { settingsGroups, type Values } from "@/lib/admin-resources";
import { notify } from "@/lib/store";
import { useSubmit } from "@/lib/use-submit";
import { FormMessage } from "../form-message";
import { FieldControl, saveButton } from "./fields";
import { ADMIN_EASE } from "./motion";
import { Card } from "./ui";

const shortLabels: Record<string, string> = {
  "Contact details": "Contact",
  Delivery: "Delivery",
  "Top of the home page": "Home Hero",
  "Offer cards": "Offer Cards",
  "Reviews section and safety note": "Reviews & Note",
};

const groupSubtitles: Record<string, string> = {
  "Contact details": "Phone, WhatsApp, email, opening hours and store address",
  Delivery: "Delivery fee, free-shipping threshold and covered cities",
  "Top of the home page": "Announcement bar, hero banner, stat card and hero artwork",
  "Offer cards": "Bundle promo card and first-order discount card on homepage",
  "Reviews section and safety note": "Customer reviews heading and footer/product safety disclaimer",
};

export function SettingsEditor({ values }: { values: Values }) {
  const [activeTab, setActiveTab] = useState<string>(settingsGroups[0]!.title);
  const navRef = useRef<HTMLElement>(null);
  const { pending, result, onSubmit } = useSubmit(saveSettings, (r) => {
    if (r.message) notify(r.message);
  });

  useEffect(() => {
    const row = navRef.current;
    const here = row?.querySelector<HTMLElement>("[aria-selected=true]");
    if (row && here) {
      row.scrollTo({ left: here.offsetLeft - (row.clientWidth - here.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [activeTab]);

  const tabs = [
    ...settingsGroups.map((g) => ({ id: g.title, label: shortLabels[g.title] ?? g.title, count: g.fields.length })),
    { id: "all", label: "All Sections", count: settingsGroups.reduce((n, g) => n + g.fields.length, 0) },
  ];

  return (
    <form
      method="post"
      onSubmit={onSubmit}
      onInvalidCapture={(e) => {
        const target = e.target as HTMLElement;
        const panel = target.closest<HTMLElement>("[data-settings-group]");
        const groupId = panel?.dataset.settingsGroup;
        if (groupId && activeTab !== "all" && activeTab !== groupId) {
          setActiveTab(groupId);
        }
      }}
      className="w-full"
    >
      {/* Segmented Section Switcher */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: ADMIN_EASE }}
        className="mb-4 rounded-2xl border border-pine/10 bg-white p-2 shadow-[0_1px_2px_rgb(2_79_58/0.04)] sm:p-2.5"
      >
        <nav
          ref={navRef}
          role="tablist"
          aria-label="Settings sections"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-mist/85 p-1 ring-1 ring-pine/8"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                  selected ? "text-white" : "text-pine/75 hover:bg-white/70 hover:text-pine-deep"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="settings-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-pine shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.5 text-[11px] tabular-nums leading-none ${
                    selected ? "bg-white/20 text-white" : "bg-white text-pine/75 ring-1 ring-pine/10"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </motion.div>

      {/* Keep all groups mounted so FormData always includes every setting */}
      <div className={activeTab === "all" ? "grid gap-4 xl:grid-cols-2" : "space-y-4"}>
        {settingsGroups.map((g) => {
          const visible = activeTab === "all" || activeTab === g.title;
          const spanTwo = activeTab === "all" && (g.title === "Top of the home page" || g.title === "Offer cards");
          return (
            <div
              key={g.title}
              data-settings-group={g.title}
              className={`${visible ? "block" : "hidden"} ${spanTwo ? "xl:col-span-2" : ""}`}
            >
              <Card title={g.title} subtitle={groupSubtitles[g.title]}>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {g.fields.map((f) => (
                    <div key={f.name} className={`min-w-0 ${f.wide ? "sm:col-span-2" : ""}`}>
                      <FieldControl compact field={f} value={values[f.name]} />
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      <FormMessage result={{ error: result.error }} className="mt-4" />

      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <span className="hidden text-xs font-medium text-pine/65 sm:inline">
          Saving updates all store &amp; homepage settings together
        </span>
        <button type="submit" disabled={pending} className={`${saveButton} w-full sm:w-auto`}>
          {pending ? "Saving…" : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
