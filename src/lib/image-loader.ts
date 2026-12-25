"use client";

/** Lets ImageKit resize and compress each picture for the screen asking for it. */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("https://")) return src;
  return `${src}${src.includes("?") ? "&" : "?"}tr=w-${width},q-${quality ?? 80}`;
}
