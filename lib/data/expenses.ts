import "server-only";
import type { ValidExpense } from "@/lib/domain/expense-input";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "./auth";
import type { WriteResult } from "./groups";
import { limitMessage } from "./limits";

/**
 * Expense writes. An expense and its splits are saved together by a database
 * function, so the split-total check sees them as one change. Row Level
 * Security decides who can write; callers validate with parseExpenseForm first.
 */

const TRY_AGAIN = "Something went wrong saving the expense. Your changes are still here, so please try again.";

type SaveInput = ValidExpense & {
  /** ISO 8601 timestamp (see spentAtFor). */
  spentAt: string;
};

function args(groupId: string, input: SaveInput) {
  return {
    p_group_id: groupId,
    p_description: input.description,
    p_amount: input.amount,
    p_currency: input.currency,
    p_exchange_rate: input.exchangeRate,
    p_exchange_rate_overridden: input.exchangeRateOverridden,
    p_paid_by: input.paidBy,
    p_split_type: input.splitType,
    p_spent_at: input.spentAt,
    p_category: input.category,
    p_notes: input.notes ?? "",
    p_splits: input.splits.map((split) => ({
      member_id: split.memberId,
      amount: split.amount,
      shares: split.shares ?? null,
      percentage: split.percentage ?? null,
    })),
  };
}

export async function createExpense(groupId: string, input: SaveInput): Promise<WriteResult<string>> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_expense", args(groupId, input));
  if (error) {
    const limit = limitMessage(error);
    if (limit) return { ok: false, message: limit };
    console.error("create_expense failed", error.code, error.message);
    return { ok: false, message: TRY_AGAIN };
  }
  return { ok: true, value: data };
}

export async function updateExpense(groupId: string, expenseId: string, input: SaveInput): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_expense", { ...args(groupId, input), p_expense_id: expenseId });
  if (error?.code === "P0002") return { ok: false, message: "This expense was deleted, so it can't be saved." };
  if (error) {
    console.error("update_expense failed", error.code, error.message);
    return { ok: false, message: TRY_AGAIN };
  }
  return { ok: true, value: undefined };
}

/** Deletes the expense; its splits go with it. */
export async function deleteExpense(groupId: string, expenseId: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .delete()
    .eq("group_id", groupId)
    .eq("id", expenseId)
    .select("id");
  if (error) {
    console.error("delete expense failed", error.code, error.message);
    return { ok: false, message: "Something went wrong deleting the expense. Please try again." };
  }
  if (data.length === 0) return { ok: false, message: "This expense was already deleted." };
  return { ok: true, value: undefined };
}
