"use client";

import { deleteExpenseAction } from "@/app/(app)/groups/[groupId]/expenses/actions";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";

/** "Delete" on an expense row, with a confirmation. */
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
  return (
    <ConfirmDeleteButton
      label={`Delete ${description}`}
      title={`Delete “${description}”?`}
      description="Balances are worked out again without it. This can't be undone."
      confirmLabel="Delete expense"
      done={{ title: "Expense deleted", description }}
      focusAfterId={focusAfterId}
      onConfirm={() => deleteExpenseAction(groupId, expenseId)}
    />
  );
}
