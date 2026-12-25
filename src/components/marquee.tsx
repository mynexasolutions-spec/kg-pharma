"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** How long to wait after a swipe settles before moving again, in ms. */
const REST = 900;

/**
 * A row that drifts on its own and can be swiped either way. It is a normal
 * scroll area holding three copies of the list; the view stays in the middle
 * copy, so there is always more to swipe to on both sides.
 */
export function Marquee({ speed, className = "", listClass, children }: {
  /** Pixels per second */
  speed: number;
  className?: string;
  /** Include right padding equal to the gap so every copy is the same width. */
  listClass: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let position = 0;
    let last = 0;
    let frame = 0;
    let resumeAt = 0;
    let touching = false;

    const toMiddle = (x: number) => {
      const copy = el.scrollWidth / 3;
      return copy ? copy + (((x % copy) + copy) % copy) : x;
    };
    const place = (x: number) => {
      position = toMiddle(x);
      el.scrollLeft = position;
    };
    const tick = (now: number) => {
      const seconds = Math.min(now - last, 50) / 1000;
      last = now;
      if (!touching && now >= resumeAt && !still.matches) {
        // Carry on from wherever a swipe ended.
        const from = Math.abs(el.scrollLeft - position) > 2 ? el.scrollLeft : position;
        place(from + speed * seconds);
      }
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (Math.abs(el.scrollLeft - position) <= 2) return; // our own movement
      resumeAt = performance.now() + REST;
      if (el.scrollLeft <= 0 || el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) place(el.scrollLeft);
    };
    const hold = () => {
      touching = true;
    };
    const release = () => {
      touching = false;
      resumeAt = performance.now() + REST;
    };

    // Only run while the row is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      place(el.scrollLeft);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("touchend", release);
    el.addEventListener("touchcancel", release);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("touchend", release);
      el.removeEventListener("touchcancel", release);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`no-scrollbar relative flex overflow-x-auto overscroll-x-contain ${className}`}>
      <ul className={listClass}>{children}</ul>
      <ul className={listClass} aria-hidden="true">{children}</ul>
      <ul className={listClass} aria-hidden="true">{children}</ul>
    </div>
  );
}
