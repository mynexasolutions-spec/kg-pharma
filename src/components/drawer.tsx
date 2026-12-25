"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./icons";

/** Slide-in panel on a native dialog, so focus trapping and Escape come for free. */
export function Drawer({ open, onClose, title, side = "right", children }: { open: boolean; onClose: () => void; title: string; side?: "left" | "right"; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (open && !el?.open) el?.showModal();
    if (!open && el?.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title}
      className={`drawer fixed inset-y-0 m-0 h-dvh max-h-none bg-white text-pine ${side === "left" ? "drawer-left left-0 right-auto w-[86%] max-w-sm" : "left-auto right-0 w-full max-w-md"}`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="grid size-10 place-items-center rounded-full hover:bg-mint"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
