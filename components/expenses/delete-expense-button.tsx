"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteExpenseAction } from "@/app/(app)/groups/[groupId]/expenses/actions";
import { FormError } from "@/components/groups/form-error";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

/**
 * "Delete" on an expense, with a confirmation. When it's gone, its row leaves
 * the list, so the toast confirms it and focus moves to `focusAfterId` (the
 * list's heading) instead of being lost.
 */
export function DeleteExpenseButton({
  groupId,
  expenseId,
  description,
  focusAfterId,
}: {
  groupId: string;
  expenseId: string;
  description: string;
  focusAfterId: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  // A deleted expense's row unmounts (dialog included) when the list refreshes.
  // Focus moves once it has, so it never lands behind the still-open modal.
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
      const result = await deleteExpenseAction(groupId, expenseId);
      if (result.error) {
        setError(result.error);
        return;
      }
      deleted.current = true;
      toast({ tone: "success", title: "Expense deleted", description });
    });
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Delete ${description}`}
        onClick={() => {
          setError(undefined);
          setOpen(true);
        }}
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Delete “${description}”?`}
        description="Balances are worked out again without it. This can't be undone."
      >
        <div className="flex flex-col gap-4">
          <FormError message={error} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirm} disabled={pending} aria-disabled={pending}>
              {pending ? "Deleting…" : "Delete expense"}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
