"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { deleteRecord, saveRecord } from "@/lib/actions/admin";
import { resources, type Field, type Values } from "@/lib/admin-resources";
import { notify } from "@/lib/store";
import { useSubmit } from "@/lib/use-submit";
import { FormMessage } from "../form-message";
import { ActionButton } from "./action-button";
import { FieldControl, saveButton } from "./fields";
import { ADMIN_EASE } from "./motion";
import { Card } from "./ui";

const fieldMap = new Map<string, Field>(resources.brands.fields.map((f) => [f.name, f]));

function pick(name: string): Field {
  return fieldMap.get(name)!;
}

export function BrandForm({ id, values }: { id?: string; values: Values }) {
  const [version, setVersion] = useState(0);
  const { pending, result, onSubmit } = useSubmit(saveRecord, (r) => {
    if (r.message) notify(r.message);
    if (!id) setVersion((v) => v + 1);
  });

  return (
    <form key={version} method="post" onSubmit={onSubmit} className="w-full">
      <input type="hidden" name="resource" value="brands" />
      {id && <input type="hidden" name="id" value={id} />}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: ADMIN_EASE }}
        className="grid items-start gap-4 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <Card title="Brand Details & Logo" subtitle="Brand name and circular marquee logo">
            <div className="space-y-3.5">
              <FieldControl compact field={pick("name")} value={values.name} />
              <FieldControl compact field={pick("image")} value={values.image} />
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
          <Card title="Order & Visibility" subtitle="Display order and homepage marquee status">
            <div className="space-y-3.5">
              <FieldControl compact field={pick("position")} value={values.position} />
              <FieldControl compact field={pick("active")} value={values.active} />
              <p className="rounded-xl border border-pine/10 bg-mist/70 p-3 text-xs leading-relaxed text-pine/75">
                Visible brands scroll smoothly in the <b className="text-pine-deep">Trusted Brands</b> row on the store home page.
              </p>
            </div>
          </Card>
        </div>
      </motion.div>

      <FormMessage result={{ error: result.error }} className="mt-4" />

      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <span className="hidden text-xs font-medium text-pine/65 sm:inline">
          {id ? "Editing brand · Square logos look sharpest in circular frames" : "Creating new brand"}
        </span>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          {id && (
            <ActionButton
              action={() => deleteRecord("brands", id)}
              confirm="Delete this brand? This cannot be undone."
              className="h-10 rounded-full px-4 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] sm:h-11 sm:px-5 sm:text-sm"
            >
              Delete
            </ActionButton>
          )}
          <button type="submit" disabled={pending} className={`${saveButton} flex-1 sm:flex-initial`}>
            {pending ? "Saving…" : id ? "Save Changes" : "Add Brand"}
          </button>
        </div>
      </div>
    </form>
  );
}
