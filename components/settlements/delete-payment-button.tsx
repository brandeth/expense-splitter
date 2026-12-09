"use client";

import { deletePaymentAction } from "@/app/(app)/groups/[groupId]/settlements/actions";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";

/**
 * "Delete" on a payment row, with a confirmation. Payments aren't edited: to
 * change one, delete it and record it again.
 */
export function DeletePaymentButton({
  groupId,
  settlementId,
  summary,
  focusAfterId,
}: {
  groupId: string;
  settlementId: string;
  /** "Jordan Park paid Alex Chen $20.00". */
  summary: string;
  focusAfterId: string;
}) {
  return (
    <ConfirmDeleteButton
      label={`Delete payment: ${summary}`}
      title="Delete this payment?"
      description={`${summary}. Balances go back to how they were before it. This can't be undone.`}
      confirmLabel="Delete payment"
      done={{ title: "Payment deleted", description: summary }}
      focusAfterId={focusAfterId}
      onConfirm={() => deletePaymentAction(groupId, settlementId)}
    />
  );
}
