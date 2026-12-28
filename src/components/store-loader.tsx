"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const EVENT_NAME = "kg-store-loader";
const DEFAULT_DURATION_MS = 1200;

/** Trigger the centered storefront circle loader for `durationMs` (default 1.2s). */
export function triggerStoreLoader(durationMs = DEFAULT_DURATION_MS) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { duration: durationMs } }));
}

export function StoreLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPathRef = useRef(pathname);

  const showFor = (durationMs = DEFAULT_DURATION_MS) => {
    setVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setVisible(false);
      timerRef.current = null;
    }, durationMs);
  };

  // Trigger on programmatic / back-forward route changes
  useEffect(() => {
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;
    const frame = requestAnimationFrame(() => showFor(DEFAULT_DURATION_MS));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  // Listen to explicit filter events & internal link clicks
  useEffect(() => {
    const onCustom = (e: Event) => {
      const custom = e as CustomEvent<{ duration?: number }>;
      showFor(custom.detail?.duration ?? DEFAULT_DURATION_MS);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        // Skip navigating to Admin (which has its own layout) or exact same URL
        if (url.pathname.startsWith("/admin")) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;
        showFor(DEFAULT_DURATION_MS);
      } catch {
        // Ignore malformed URLs
      }
    };

    window.addEventListener(EVENT_NAME, onCustom);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(EVENT_NAME, onCustom);
      document.removeEventListener("click", onClick, true);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading KG Pharma"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-pine-deep/25 px-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 4 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-3.5"
          >
            {/* Circular Ring Loader with KG Pharma Logo inside */}
            <div className="relative grid size-22 place-items-center rounded-full bg-white/95 shadow-[0_24px_60px_-12px_rgba(1,60,44,0.42)] ring-1 ring-white/80 sm:size-26">
              {/* Soft inner track */}
              <span className="absolute inset-1 rounded-full border-[3px] border-mint" aria-hidden="true" />
              {/* Primary smooth spinning emerald arc */}
              <span
                className="absolute inset-1 animate-spin rounded-full border-[3px] border-leaf border-t-transparent border-r-transparent [animation-duration:0.85s]"
                aria-hidden="true"
              />
              {/* Inner counter-rotating amber accent ring */}
              <span
                className="absolute inset-2.5 animate-spin rounded-full border-2 border-amber/80 border-b-transparent border-l-transparent [animation-direction:reverse] [animation-duration:1.15s]"
                aria-hidden="true"
              />
              {/* Brand Logo Mark centered inside the circle */}
              <svg viewBox="0 0 40 24" className="relative z-10 h-6 w-auto text-pine sm:h-7" aria-hidden="true">
                <path d="M8 3h6a4 4 0 0 1 3.700 5.5l-4 10A4 4 0 0 1 10 21H5a4 4 0 0 1-3.700-5.5l3-10A4 4 0 0 1 8 3Z" fill="currentColor" />
                <path d="M32 3h-6a4 4 0 0 0-3.700 5.5l4 10A4 4 0 0 0 30 21h5a4 4 0 0 0 3.700-5.5l-3-10A4 4 0 0 0 32 3Z" fill="#2fd191" />
              </svg>
            </div>

            {/* Brand Name below the circle */}
            <div className="flex items-center gap-2 rounded-full border border-white/75 bg-white/92 px-4 py-1.5 shadow-lg backdrop-blur-md">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-leaf" />
              </span>
              <span className="text-xs font-bold tracking-tight text-pine-deep sm:text-sm">KG Pharma</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
