"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode, type RefObject } from "react";

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 320, damping: 36, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-linear-to-r from-leaf via-amber to-pine"
    />
  );
}

function RouteScrollReset({ lenisRef }: { lenisRef: RefObject<Lenis | null> }) {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const lenis = lenisRef.current;
    const hash = window.location.hash;
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -96 });
        else target.scrollIntoView();
        return;
      }
    }
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, lenisRef]);

  return null;
}

/** Storefront smooth scrolling (Lenis) + global Motion accessibility config. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      prevent: (node) => Boolean(node.closest("dialog, [data-lenis-prevent]")),
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -96 });
      window.history.pushState(null, "", hash);
    };
    document.addEventListener("click", onAnchorClick);

    const onScrollEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ element?: HTMLElement | null; offset?: number }>).detail;
      const target = detail?.element;
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: detail.offset ?? -92, duration: 0.75 });
      } else {
        target.scrollIntoView({ behavior: "auto", block: "start" });
      }
    };
    window.addEventListener("smooth-scroll-to", onScrollEvent);

    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        window.cancelAnimationFrame(rafId);
        lenis.destroy();
        lenisRef.current = null;
      }
    };
    reduced.addEventListener("change", onMotionChange);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("smooth-scroll-to", onScrollEvent);
      reduced.removeEventListener("change", onMotionChange);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}>
        <RouteScrollReset lenisRef={lenisRef} />
      </Suspense>
      <ScrollProgress />
      {children}
    </MotionConfig>
  );
}
