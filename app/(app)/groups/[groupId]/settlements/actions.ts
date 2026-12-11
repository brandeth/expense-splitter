"use server";

import { revalidatePath } from "next/cache";
import { requireLiveUser } from "@/lib/data/auth";
import { getGroup } from "@/lib/data/groups";
import { noteGuestChange } from "@/lib/data/guest";
import { createSettlement, deleteSettlement } from "@/lib/data/settlements";
import { spentAtFor, utcToday } from "@/lib/domain/expense-input";
import {
  isAllSettled,
  parseSettlementForm,
  paymentSentence,
  withSettlement,
  type SettlementFieldErrors,
} from "@/lib/domain/settlement-input";
import { formatMoney } from "@/lib/money/format";

/**
 * `done` changes on every success. `title` and `message` are the
 * confirmation, ready for a toast (which screen readers announce).
 */
export type RecordPaymentState = {
  error?: string;
  fieldErrors?: SettlementFieldErrors;
  done?: number;
  title?: string;
  message?: string;
};
export type DeletePaymentState = { error?: string; done?: number };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function refresh(groupId: string) {
  revalidatePath("/groups", "layout");
  revalidatePath(`/groups/${groupId}`, "layout");
}

/**
 * Records a payment after checking it against the group's balances as they
 * are now: the payer must owe, the recipient must be owed, and it can't be
 * more than the smaller of the two.
 */
export async function recordPaymentAction(
  groupId: string,
  _prev: RecordPaymentState,
  formData: FormData,
): Promise<RecordPaymentState> {
  const user = await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: "This group no longer exists, or you no longer have access to it." };

  const now = Date.now();
  const parsed = parseSettlementForm(
    {
      from: text(formData, "from"),
      to: text(formData, "to"),
      amount: text(formData, "amount"),
      currency: text(formData, "currency"),
      date: text(formData, "date"),
      exchangeRate: text(formData, "exchangeRate"),
      exchangeRateOverridden: text(formData, "exchangeRateOverridden") === "true",
      debt: text(formData, "debt"),
    },
    group,
    utcToday(now),
  );
  if (!parsed.ok) {
    const { who, ...fields } = parsed.errors;
    // A "who" problem means balances changed since the dialog opened (someone else recorded a payment).
    return { fieldErrors: parsed.errors, error: who ?? (Object.values(fields).some(Boolean) ? "Check the highlighted fields." : undefined) };
  }

  const payment = parsed.settlement;
  const settledAt = spentAtFor(payment.date, now);
  const result = await createSettlement(groupId, { ...payment, settledAt });
  if (!result.ok) return { error: result.message };
  refresh(groupId);

  const member = (id: string) => group.members.find((m) => m.id === id);
  const from = member(payment.from);
  const to = member(payment.to);
  const sentence = paymentSentence({
    fromName: from?.name ?? "Someone",
    toName: to?.name ?? "someone",
    fromIsYou: from?.userId === user.id,
    toIsYou: to?.userId === user.id,
    amount: formatMoney(payment.amount, payment.currency),
  });
  const after = withSettlement(group, {
    id: result.value,
    from: payment.from,
    to: payment.to,
    amount: payment.amount,
    currency: payment.currency,
    exchangeRate: payment.exchangeRate,
    date: settledAt,
  });

  await noteGuestChange(user);
  if (isAllSettled(after)) {
    return { done: now, title: "All settled up!", message: `${sentence} Everyone in ${group.name} is back to zero.` };
  }
  return {
    done: now,
    title: "Payment recorded",
    message: payment.remaining > 0 ? `${sentence} ${formatMoney(payment.remaining, group.currency)} still to go.` : sentence,
  };
}

export async function deletePaymentAction(groupId: string, settlementId: string): Promise<DeletePaymentState> {
  await requireLiveUser();
  const result = await deleteSettlement(groupId, settlementId);
  if (!result.ok) return { error: result.message };
  refresh(groupId);
  return { done: Date.now() };
}
