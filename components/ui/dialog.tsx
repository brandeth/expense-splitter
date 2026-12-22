"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /**
   * center: a centered modal on every screen size.
   * sheet: slides up from the bottom on small screens, centered from `sm` up.
   * drawer: full-height panel from the left (mobile navigation).
   */
  variant?: "center" | "sheet" | "drawer";
  /** Hide the visible title (it stays the accessible name). */
  hideTitle?: boolean;
  className?: string;
  children: React.ReactNode;
};

const variants = {
  center: "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-xl bg-surface",
  sheet:
    "mx-0 mt-auto mb-0 max-h-[calc(100dvh-2rem)] w-full max-w-none rounded-t-xl bg-surface " +
    "sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-xl",
  drawer: "m-0 h-dvh max-h-dvh w-[min(20rem,calc(100%-3rem))] rounded-r-xl bg-bg-secondary",
} as const;

/**
 * Modal dialog on the native <dialog> element: focus is trapped while open,
 * Escape closes it, and focus returns to the trigger on close. Put
 * `data-autofocus` on the field that should take focus when it opens.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  variant = "center",
  hideTitle = false,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal() focuses the first focusable element, the Close button. React's
      // autoFocus has already run by then (on mount), so form dialogs mark their
      // first field with data-autofocus instead.
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
    // Next keeps a page you've left mounted but hidden. Left open there, a modal
    // would still make the page you're on inert, so it closes with its page.
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // The event waits for the next frame, so it can arrive after the dialog has been
      // opened again. That close is over and done with.
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      // A click on the backdrop lands on the <dialog> element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        // Flex, so the content scrolls inside the maximum height and the title and Close stay put.
        "flex-col border border-border p-0 text-text-primary shadow-lg open:flex",
        variants[variant],
        className,
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className={cn("flex items-start gap-4 px-5 pt-5", hideTitle && "justify-end")}>
          <div className={cn("min-w-0 flex-1", hideTitle && "sr-only")}>
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-text-secondary">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Close" onClick={onClose} className="-mt-1 -mr-2">
            <X aria-hidden="true" />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-5">{children}</div>
      </div>
    </dialog>
  );
}
