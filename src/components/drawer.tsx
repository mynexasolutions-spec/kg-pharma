"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./icons";

/** Slide-in panel on a native dialog, so focus trapping and Escape come for free. */
export function Drawer({
  open,
  onClose,
  title,
  badge,
  side = "right",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  badge?: ReactNode;
  side?: "left" | "right";
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (open && !el?.open) el?.showModal();
    if (!open && el?.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title}
      className={`drawer fixed inset-y-0 m-0 h-dvh max-h-none bg-white text-pine shadow-2xl ${
        side === "left"
          ? "drawer-left left-0 right-auto w-[88%] max-w-sm sm:rounded-r-3xl"
          : "left-auto right-0 w-full max-w-[27.5rem] sm:rounded-l-3xl"
      }`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-pine/8 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <h2 className="truncate text-xl font-bold tracking-tight text-pine-deep sm:text-2xl">{title}</h2>
            {badge}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title.toLowerCase()}`}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-pine/10 bg-mist/60 text-pine transition hover:bg-mint active:scale-95 sm:size-10"
          >
            <Icon name="close" className="size-4.5 sm:size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
