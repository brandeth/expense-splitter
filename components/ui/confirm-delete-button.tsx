"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { FormError } from "@/components/groups/form-error";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { useToast } from "./toast";
import { attempt } from "@/lib/action-failure";

/**
 * A small "Delete" for a row, with a confirmation dialog. Once the row is
 * gone it leaves the list, so the toast confirms it and focus moves to
 * `focusAfterId` (the list's heading) instead of being lost.
 */
export function ConfirmDeleteButton({
  label,
  title,
  description,
  confirmLabel,
  done,
  focusAfterId,
  onConfirm,
}: {
  /** The button's accessible name, naming the row: "Delete Dinner at Ichiran". */
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  /** The toast once it's deleted. */
  done: { title: string; description?: string };
  focusAfterId: string;
  onConfirm: () => Promise<{ error?: string }>;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  // A deleted row unmounts (dialog included) when the list refreshes. Focus
  // moves once it has, so it never lands behind the still-open modal.
  const deleted = useRef(false);
  useEffect(
    () => () => {
      if (!deleted.current) return;
      const heading = document.getElementById(focusAfterId);
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    },
    [focusAfterId],
  );

  function confirm() {
    startTransition(async () => {
      // A dropped request becomes the dialog's error, like a refusal, instead of an error screen.
      const result = await attempt(onConfirm);
      if (result.error) {
        setError(result.error);
        return;
      }
      deleted.current = true;
      toast({ tone: "success", ...done });
    });
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={label}
        onClick={() => {
          setError(undefined);
          setOpen(true);
        }}
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description}>
        <div className="flex flex-col gap-4">
          <FormError message={error} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirm} disabled={pending} aria-disabled={pending}>
              {pending ? "Deleting…" : confirmLabel}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
