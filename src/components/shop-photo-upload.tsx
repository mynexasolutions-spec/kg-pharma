"use client";

import Image from "next/image";
import { useId, useState, useSyncExternalStore, useTransition } from "react";
import { uploadShopPhoto } from "@/lib/actions/account";
import type { StoredImage } from "@/lib/types";

export function ShopPhotoUpload({
  label,
  name,
  defaultValue = null,
  hint,
  required = false,
  compact = false,
}: {
  label: string;
  name: string;
  defaultValue?: StoredImage | null;
  hint?: string;
  required?: boolean;
  compact?: boolean;
}) {
  const [image, setImage] = useState<StoredImage | null>(defaultValue);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const id = useId();
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const handleFile = (file: File) => {
    setError("");
    if (file.size > 4 * 1024 * 1024) {
      setError("Photo must be under 4 MB.");
      return;
    }
    start(async () => {
      const form = new FormData();
      form.append("file", file);
      const res = await uploadShopPhoto(form).catch(() => ({
        error: "Upload failed. Please try again.",
      }));
      if ("error" in res) setError(res.error);
      else setImage(res.image);
    });
  };

  return (
    <div role="group" aria-labelledby={id} className="min-w-0">
      <p id={id} className="text-[15px] font-semibold text-pine-deep sm:text-base">
        {label}
        {!required && <span className="font-normal text-pine/60"> (optional)</span>}
      </p>
      <input type="hidden" name={name} value={JSON.stringify(image)} />

      <div className="mt-1.5">
        {image ? (
          <div className={`flex items-center gap-2.5 rounded-xl border border-pine/20 bg-mist/70 ${compact ? "h-12 px-2.5 sm:h-[3.125rem]" : "p-2.5"}`}>
            <div className={`relative shrink-0 overflow-hidden rounded-lg border border-pine/15 bg-white ${compact ? "size-8" : "size-14"}`}>
              <Image src={image.url} alt={label} fill sizes={compact ? "32px" : "56px"} className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              {!compact && <p className="truncate text-sm font-semibold text-pine-deep">Photo uploaded</p>}
              <div className={`${compact ? "" : "mt-1"} flex flex-wrap items-center gap-3 text-sm sm:text-[15px]`}>
                <label className="cursor-pointer font-semibold text-leaf underline-offset-4 hover:underline">
                  {pending ? "Uploading…" : "Replace"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={pending || !ready}
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) handleFile(file);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setError("");
                  }}
                  className="font-semibold text-[#8c1d13] underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <label
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-pine/30 bg-mist/55 px-3.5 text-left transition hover:border-pine hover:bg-mint/70 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pine ${
              compact ? "h-12 py-1.5 sm:h-[3.125rem]" : "min-h-[4.75rem] py-2.5"
            } ${pending ? "pointer-events-none opacity-70" : ""}`}
          >
            <span className={`grid shrink-0 place-items-center rounded-lg bg-white text-leaf shadow-2xs ring-1 ring-pine/10 ${compact ? "size-8" : "size-9"}`}>
              {pending ? (
                <span className="size-4 animate-spin rounded-full border-2 border-leaf border-t-transparent" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold text-pine-deep sm:text-base">
                {pending ? "Uploading…" : "Upload photo"}
              </span>
              {!compact && (
                <span className="block truncate text-xs text-pine/60">
                  {hint ?? "JPG, PNG, WebP · max 4 MB"}
                </span>
              )}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={pending || !ready}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) handleFile(file);
              }}
            />
          </label>
        )}
      </div>
      {error && (
        <p aria-live="polite" className="mt-1 text-xs font-semibold text-[#8c1d13]">
          {error}
        </p>
      )}
    </div>
  );
}
