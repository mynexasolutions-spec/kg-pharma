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

const fieldMap = new Map<string, Field>(resources.promos.fields.map((f) => [f.name, f]));

function pick(name: string): Field {
  return fieldMap.get(name)!;
}

export function PromoForm({ id, values }: { id?: string; values: Values }) {
  const [version, setVersion] = useState(0);
  const { pending, result, onSubmit } = useSubmit(saveRecord, (r) => {
    if (r.message) notify(r.message);
    if (!id) setVersion((v) => v + 1);
  });

  return (
    <form key={version} method="post" onSubmit={onSubmit} className="w-full">
      <input type="hidden" name="resource" value="promos" />
      {id && <input type="hidden" name="id" value={id} />}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: ADMIN_EASE }}
        className="grid items-start gap-4 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <Card title="Promo Code & Limits" subtitle="Coupon code, discount percentage, minimum order and expiry">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <FieldControl compact field={pick("code")} value={values.code} />
              <FieldControl compact field={pick("percent")} value={values.percent} />
              <FieldControl compact field={pick("min_subtotal")} value={values.min_subtotal} />
              <FieldControl compact field={pick("max_uses")} value={values.max_uses} />
              <div className="sm:col-span-2">
                <FieldControl compact field={pick("expires_at")} value={values.expires_at} />
              </div>
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
          <Card title="Eligibility & Status" subtitle="Control who can redeem this code and when it is live">
            <div className="space-y-3">
              <FieldControl compact field={pick("active")} value={values.active} />
              <FieldControl compact field={pick("first_order_only")} value={values.first_order_only} />
              <p className="rounded-xl border border-pine/10 bg-mist/70 p-3 text-xs leading-relaxed text-pine/75">
                Customers can enter active promo codes in the checkout summary. First-order codes check both account and phone number.
              </p>
            </div>
          </Card>
        </div>
      </motion.div>

      <FormMessage result={{ error: result.error }} className="mt-4" />

      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <span className="hidden text-xs font-medium text-pine/65 sm:inline">
          {id ? "Editing promo code · Customers apply codes in cart or checkout" : "Creating new promo code"}
        </span>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          {id && (
            <ActionButton
              action={() => deleteRecord("promos", id)}
              confirm="Delete this promo code? This cannot be undone."
              className="h-10 rounded-full px-4 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] sm:h-11 sm:px-5 sm:text-sm"
            >
              Delete
            </ActionButton>
          )}
          <button type="submit" disabled={pending} className={`${saveButton} flex-1 sm:flex-initial`}>
            {pending ? "Saving…" : id ? "Save Changes" : "Add Promo Code"}
          </button>
        </div>
      </div>
    </form>
  );
}
