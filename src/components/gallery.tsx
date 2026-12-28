"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Icon } from "./icons";
import { ProductImage } from "./product-image";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  const total = images.length;
  const activeSrc = images[current] ?? images[0] ?? null;
  const prev = () => setCurrent((i) => (i - 1 + total) % total);
  const next = () => setCurrent((i) => (i + 1) % total);

  return (
    <div className="relative">
      <div className="relative mx-auto flex aspect-[4/3] w-full max-w-[560px] items-center justify-center overflow-hidden p-5 sm:aspect-square sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSrc ?? "empty"}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="flex size-full items-center justify-center"
          >
            <ProductImage
              src={activeSrc}
              alt={name}
              eager
              sizes="(min-width: 1024px) 560px, 100vw"
              className="size-full max-h-full"
            />
          </motion.div>
        </AnimatePresence>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous picture"
              className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-pine/10 bg-white/90 text-pine shadow-sm backdrop-blur-xs transition hover:bg-white active:scale-95 sm:size-10"
            >
              <Icon name="arrow" className="size-4 rotate-180" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next picture"
              className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-pine/10 bg-white/90 text-pine shadow-sm backdrop-blur-xs transition hover:bg-white active:scale-95 sm:size-10"
            >
              <Icon name="arrow" className="size-4" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-pine shadow-2xs backdrop-blur-xs">
              {current + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div role="group" aria-label="Pictures" className="no-scrollbar flex justify-start gap-2 overflow-x-auto border-t border-pine/8 bg-white/60 px-4 py-3 sm:justify-center">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Picture ${i + 1}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
              className="shrink-0 rounded-xl border-2 border-transparent bg-white p-1 shadow-2xs transition hover:-translate-y-0.5 aria-pressed:border-pine aria-pressed:ring-2 aria-pressed:ring-pine/15"
            >
              <ProductImage src={src} sizes="64px" className="size-13 sm:size-14" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
