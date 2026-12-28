"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

/** Snapping row with an arrow on each side. Also scrolls by trackpad, touch and arrow keys. */
export function Carousel({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => setEnds({ start: el.scrollLeft < 2, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 2 });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const el = list.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: calm ? "auto" : "smooth" });
  };

  // aria-disabled keeps keyboard focus on the button when an end is reached.
  const arrow = "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-pine/20 bg-white text-pine shadow-lg transition-colors [--focus:var(--color-amber)] hover:bg-amber aria-disabled:cursor-not-allowed aria-disabled:text-pine/35 aria-disabled:hover:bg-white";
  return (
    <div role="group" aria-label={label} className={`relative ${className}`}>
      <ul ref={list} tabIndex={0} aria-label={label} className="no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-3xl py-2">{children}</ul>
      <button type="button" onClick={() => move(-1)} aria-disabled={ends.start} aria-label={`Previous ${label.toLowerCase()}`} className={`${arrow} left-0 -translate-x-1/2`}><Icon name="arrow" className="rotate-180" /></button>
      <button type="button" onClick={() => move(1)} aria-disabled={ends.end} aria-label={`Next ${label.toLowerCase()}`} className={`${arrow} right-0 translate-x-1/2`}><Icon name="arrow" /></button>
    </div>
  );
}
