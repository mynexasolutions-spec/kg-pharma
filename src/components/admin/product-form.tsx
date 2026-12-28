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

const fieldMap = new Map<string, Field>(resources.products.fields.map((f) => [f.name, f]));

function pick(name: string): Field {
  return fieldMap.get(name)!;
}

export function ProductForm({
  id,
  values,
  categories,
}: {
  id?: string;
  values: Values;
  categories: { id: string; name: string }[];
}) {
  const [version, setVersion] = useState(0);
  const { pending, result, onSubmit } = useSubmit(saveRecord, (r) => {
    if (r.message) notify(r.message);
    if (!id) setVersion((v) => v + 1);
  });

  return (
    <form key={version} method="post" onSubmit={onSubmit} className="w-full">
      <input type="hidden" name="resource" value="products" />
      {id && <input type="hidden" name="id" value={id} />}
      {id && "stock" in values && <input type="hidden" name="stock_shown" value={String(values.stock)} />}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: ADMIN_EASE }}
        className="grid items-start gap-2 lg:grid-cols-12"
      >
        {/* Left: Core Details, Media & Usage */}
        <div className="grid min-w-0 gap-4 lg:col-span-6">
          <Card title="Product Details & Media" subtitle="Name, web address, pack size and product photos">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FieldControl compact field={pick("name")} value={values.name} />
              </div>
              <FieldControl compact field={pick("slug")} value={values.slug} />
              <FieldControl compact field={pick("size")} value={values.size} />
              <div className="sm:col-span-2">
                <FieldControl compact field={pick("images")} value={values.images} />
              </div>
            </div>
          </Card>

          <Card title="Description & Usage" subtitle="Customer-facing overview, bullet highlights and directions">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FieldControl compact rows={3} field={pick("about")} value={values.about} />
              </div>
              <FieldControl compact rows={4} field={pick("points")} value={values.points} />
              <FieldControl compact rows={4} field={pick("directions")} value={values.directions} />
            </div>
          </Card>
        </div>

        {/* Right: Pricing, Inventory & Organization */}
        <div className="grid min-w-0 gap-4 lg:col-span-6 lg:sticky lg:top-6">
          <Card title="Pricing & Inventory" subtitle="Selling price, discount comparison and stock">
            <div className="grid grid-cols-2 gap-3">
              <FieldControl compact field={pick("price")} value={values.price} />
              <FieldControl compact field={pick("was")} value={values.was} />
              <FieldControl compact field={pick("stock")} value={values.stock} />
              <FieldControl compact field={pick("position")} value={values.position} />
            </div>
          </Card>

          <Card title="Catalog & Visibility" subtitle="Category placement, homepage sections and status">
            <div className="space-y-3">
              <FieldControl compact field={pick("category_id")} value={values.category_id} categories={categories} />
              <FieldControl compact field={pick("tabs")} value={values.tabs} />
              <div className="space-y-2 pt-1">
                <FieldControl compact field={pick("active")} value={values.active} />
                <FieldControl compact field={pick("flash")} value={values.flash} />
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      <FormMessage result={{ error: result.error }} className="mt-4" />

      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <span className="hidden text-xs font-medium text-pine/65 sm:inline">
          {id ? "Editing existing product · Changes apply immediately after saving" : "Creating new product · Fill required fields to publish"}
        </span>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          {id && (
            <ActionButton
              action={() => deleteRecord("products", id)}
              confirm="Delete this product? This cannot be undone."
              className="h-10 rounded-full px-4 text-xs font-semibold text-[#8c1d13] transition hover:bg-[#fdecea] sm:h-11 sm:px-5 sm:text-sm"
            >
              Delete
            </ActionButton>
          )}
          <button type="submit" disabled={pending} className={`${saveButton} flex-1 sm:flex-initial`}>
            {pending ? "Saving…" : id ? "Save Changes" : "Add Product"}
          </button>
        </div>
      </div>
    </form>
  );
}
