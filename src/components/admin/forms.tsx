"use client";

import { useState } from "react";
import { deleteRecord, saveRecord, saveSettings } from "@/lib/actions/admin";
import { resources, settingsGroups, type Values } from "@/lib/admin-resources";
import { slugify } from "@/lib/format";
import { notify } from "@/lib/store";
import { useSubmit } from "@/lib/use-submit";
import { FormMessage } from "../form-message";
import { ActionButton } from "./action-button";
import { Fields, saveButton } from "./fields";
import { Card } from "./ui";

export function RecordForm({ resource: key, id, values, categories }: { resource: string; id?: string; values: Values; categories: { id: string; name: string }[] }) {
  const resource = resources[key];
  // Visited pages stay alive while hidden, so start a clean form after each entry is added.
  const [version, setVersion] = useState(0);
  const { pending, result, onSubmit } = useSubmit(saveRecord, (r) => {
    if (r.message) notify(r.message);
    if (!id) setVersion((v) => v + 1);
  });
  return (
    <form key={version} method="post" onSubmit={onSubmit} className="w-full">
      <Card>
        <input type="hidden" name="resource" value={key} />
        {id && <input type="hidden" name="id" value={id} />}
        {id && "stock" in values && <input type="hidden" name="stock_shown" value={String(values.stock)} />}
        <Fields fields={resource.fields} values={values} categories={categories} />
      </Card>
      <FormMessage result={{ error: result.error }} className="mt-4" />
      <div className="sticky bottom-0 z-10 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md">
        <button type="submit" disabled={pending} className={saveButton}>
          {pending ? "Saving…" : id ? "Save Changes" : `Add ${resource.one}`}
        </button>
        {id && !resource.fixed && (
          <ActionButton
            action={() => deleteRecord(key, id)}
            confirm={`Delete this ${resource.one}? This cannot be undone.`}
            className="h-11 rounded-full px-5 text-sm font-semibold text-[#8c1d13] transition hover:bg-[#fdecea]"
          >
            Delete
          </ActionButton>
        )}
      </div>
    </form>
  );
}

export function SettingsForm({ values }: { values: Values }) {
  const { pending, result, onSubmit } = useSubmit(saveSettings, (r) => {
    if (r.message) notify(r.message);
  });
  return (
    <form method="post" onSubmit={onSubmit} className="w-full">
      <div className="grid items-start gap-5 xl:grid-cols-[14.5rem_1fr]">
        <aside className="hidden xl:sticky xl:top-6 xl:block">
          <div className="rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04)]">
            <p className="mb-2 px-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-pine/55">Sections</p>
            <nav aria-label="Settings sections" className="space-y-0.5">
              {settingsGroups.map((g) => (
                <a
                  key={g.title}
                  href={`#${slugify(g.title)}`}
                  className="block rounded-xl px-2.5 py-2 text-xs font-semibold text-pine/80 transition hover:bg-mint hover:text-pine-deep"
                >
                  {g.title}
                </a>
              ))}
            </nav>
            <div className="mt-3 border-t border-pine/10 pt-3">
              <button type="submit" disabled={pending} className={`${saveButton} w-full`}>
                {pending ? "Saving…" : "Save Settings"}
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          {settingsGroups.map((g) => (
            <div key={g.title} id={slugify(g.title)} className="scroll-mt-24">
              <Card title={g.title}>
                <Fields fields={g.fields} values={values} />
              </Card>
            </div>
          ))}
          <div className="sticky bottom-0 z-10 rounded-2xl border border-pine/10 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md xl:hidden">
            <FormMessage result={{ error: result.error }} className="mb-3" />
            <button type="submit" disabled={pending} className={`${saveButton} w-full sm:w-auto`}>
              {pending ? "Saving…" : "Save Settings"}
            </button>
          </div>
          {result.error && (
            <div className="hidden xl:block">
              <FormMessage result={{ error: result.error }} />
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
