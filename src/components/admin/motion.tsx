"use client";

import { MotionConfig, motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

export const ADMIN_EASE = [0.22, 1, 0.36, 1] as const;

/** Respects system reduced-motion preferences across the entire admin dashboard. */
export function AdminMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Crisp entrance for page sections and headers. */
export function AdminFade({
  children,
  className,
  delay = 0,
  y = 12,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: ADMIN_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Staggered container for KPI grids, card lists, and mobile cards. */
export function AdminStagger({
  children,
  className,
  as = "ul",
  stagger = 0.045,
}: {
  children: ReactNode;
  className?: string;
  as?: "ul" | "div" | "ol";
  stagger?: number;
}) {
  const Component = motion[as];
  return (
    <Component
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </Component>
  );
}

/** Child item for AdminStagger. */
export function AdminStaggerItem({
  children,
  className,
  as = "li",
}: {
  children: ReactNode;
  className?: string;
  as?: "li" | "div";
}) {
  const Component = motion[as];
  return (
    <Component
      variants={{
        hidden: { opacity: 0, y: 12, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.32, ease: ADMIN_EASE },
        },
      }}
      className={className}
    >
      {children}
    </Component>
  );
}

/** Interactive card with subtle hover elevation and tap feedback. */
export function AdminInteractiveCard({
  children,
  className,
  ...props
}: { children: ReactNode; className?: string } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2, ease: ADMIN_EASE } }}
      whileTap={{ scale: 0.99 }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Smooth animated progress bar for stock meters, top sellers, and steppers. */
export function AdminProgressBar({
  percent,
  className = "bg-leaf",
  delay = 0.1,
}: {
  percent: number;
  className?: string;
  delay?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-pine/10">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.55, delay, ease: ADMIN_EASE }}
        className={`h-full rounded-full ${className}`}
      />
    </div>
  );
}
