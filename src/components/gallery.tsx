"use client";

import { useState } from "react";
import { ProductImage } from "./product-image";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  return (
    <>
      <ProductImage src={images[current] ?? images[0] ?? null} alt={name} eager sizes="(min-width: 1024px) 600px, 100vw" className="mx-auto w-full max-w-[600px] p-[6%]" />
      {images.length > 1 && (
        <div role="group" aria-label="Pictures" className="flex flex-wrap justify-center gap-2 px-4 pb-5">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Picture ${i + 1}`} aria-pressed={i === current} onClick={() => setCurrent(i)} className="rounded-xl border-2 border-transparent bg-white p-1 aria-pressed:border-pine">
              <ProductImage src={src} sizes="64px" className="size-14" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
