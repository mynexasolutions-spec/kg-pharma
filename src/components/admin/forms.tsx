"use client";

import { useState } from "react";
import { deleteRecord, saveRecord, saveSettings } from "@/lib/actions/admin";
import { resources, settingsGroups, type Values } from "@/lib/admin-resources";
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
    <form key={version} method="post" onSubmit={onSubmit} className="max-w-3xl">
      <Card>
        <input type="hidden" name="resource" value={key} />
        {id && <input type="hidden" name="id" value={id} />}
        {id && "stock" in values && <input type="hidden" name="stock_shown" value={String(values.stock)} />}
        <Fields fields={resource.fields} values={values} categories={categories} />
      </Card>
      <FormMessage result={{ error: result.error }} className="mt-4" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button type="submit" disabled={pending} className={saveButton}>{pending ? "Saving…" : id ? "Save Changes" : `Add ${resource.one}`}</button>
        {id && !resource.fixed && <ActionButton action={() => deleteRecord(key, id)} confirm={`Delete this ${resource.one}? This cannot be undone.`} className="h-11 rounded-full px-5 text-sm font-semibold text-[#8c1d13] hover:bg-[#fdecea]">Delete</ActionButton>}
      </div>
    </form>
  );
}

export function SettingsForm({ values }: { values: Values }) {
  const { pending, result, onSubmit } = useSubmit(saveSettings, (r) => {
    if (r.message) notify(r.message);
  });
  return (
    <form method="post" onSubmit={onSubmit} className="max-w-3xl space-y-5">
      {settingsGroups.map((g) => <Card key={g.title} title={g.title}><Fields fields={g.fields} values={values} /></Card>)}
      <div className="sticky bottom-0 -mx-1 bg-mist px-1 py-4">
        <FormMessage result={{ error: result.error }} className="mb-3" />
        <button type="submit" disabled={pending} className={saveButton}>{pending ? "Saving…" : "Save Settings"}</button>
      </div>
    </form>
  );
}
