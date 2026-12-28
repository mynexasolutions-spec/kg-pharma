"use client";

import { motion } from "motion/react";
import { saveRecord } from "@/lib/actions/admin";
import { resources, type Field, type Values } from "@/lib/admin-resources";
import { notify } from "@/lib/store";
import { useSubmit } from "@/lib/use-submit";
import { FormMessage } from "../form-message";
import { FieldControl, saveButton } from "./fields";
import { ADMIN_EASE } from "./motion";
import { Card } from "./ui";

const fieldMap = new Map<string, Field>(resources.pages.fields.map((f) => [f.name, f]));

function pick(name: string): Field {
  return fieldMap.get(name)!;
}

export function PageForm({ id, slug, values }: { id: string; slug: string; values: Values }) {
  const { pending, result, onSubmit } = useSubmit(saveRecord, (r) => {
    if (r.message) notify(r.message);
  });

  return (
    <form method="post" onSubmit={onSubmit} className="w-full">
      <input type="hidden" name="resource" value="pages" />
      <input type="hidden" name="id" value={id} />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: ADMIN_EASE }}
        className="grid items-start gap-4 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <Card title="Page Content" subtitle="Heading, short intro and main storefront text">
            <div className="space-y-3.5">
              <FieldControl compact field={pick("title")} value={values.title} />
              <FieldControl compact rows={2} field={pick("intro")} value={values.intro} />
              <FieldControl compact rows={14} field={pick("body")} value={values.body} />
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
          <Card title="Page Artwork" subtitle="Optional picture (featured on the About page)">
            <FieldControl compact field={pick("image")} value={values.image} />
          </Card>

          <Card title="Formatting & URL" subtitle="How headings and paragraphs work">
            <dl className="space-y-2.5 text-xs text-pine/80">
              <div className="flex items-center justify-between rounded-xl bg-mist/70 px-3 py-2">
                <dt className="font-semibold text-pine/70">Public URL</dt>
                <dd className="font-mono font-bold text-pine-deep">/{slug}</dd>
              </div>
              <div className="rounded-xl border border-pine/10 bg-mist/50 p-3 leading-relaxed">
                <p>
                  Start a line with <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-pine-deep">## </code> for a section heading.
                </p>
                <p className="mt-1.5">Leave an empty line between paragraphs to separate sections cleanly.</p>
              </div>
            </dl>
          </Card>
        </div>
      </motion.div>

      <FormMessage result={{ error: result.error }} className="mt-4" />

      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <span className="hidden text-xs font-medium text-pine/65 sm:inline">
          Editing /{slug} · Built-in store pages cannot be deleted
        </span>
        <button type="submit" disabled={pending} className={`${saveButton} w-full sm:w-auto`}>
          {pending ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
