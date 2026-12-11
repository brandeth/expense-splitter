"use server";

import { revalidatePath } from "next/cache";
import { requireLiveUser } from "@/lib/data/auth";
import { addCategory } from "@/lib/data/categories";
import { createExpense, deleteExpense, updateExpense } from "@/lib/data/expenses";
import { noteGuestChange } from "@/lib/data/guest";
import { getGroup } from "@/lib/data/groups";
import {
  expenseMembers,
  parseExpenseForm,
  spentAtFor,
  utcToday,
  type ExpenseFieldErrors,
  type ExpenseFormValues,
} from "@/lib/domain/expense-input";
import { resolveCategory } from "@/lib/domain/categories";
import type { SplitType } from "@/lib/domain/types";

/** `done` changes on every success, so the form can announce it and move on. */
export type ExpenseFormState = { error?: string; fieldErrors?: ExpenseFieldErrors; done?: number };
export type DeleteExpenseState = { error?: string; done?: number };

const GONE = "This group no longer exists, or you no longer have access to it.";
const DELETED = "This expense was deleted, so it can't be saved.";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** The form's fields. Per-person values are posted as `value:<memberId>`. */
function readForm(formData: FormData): ExpenseFormValues {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (key.startsWith("value:") && typeof value === "string") values[key.slice("value:".length)] = value;
  }
  return {
    amount: text(formData, "amount"),
    currency: text(formData, "currency"),
    description: text(formData, "description"),
    date: text(formData, "date"),
    category: text(formData, "category"),
    notes: text(formData, "notes"),
    paidBy: text(formData, "paidBy"),
    splitType: text(formData, "splitType") as SplitType,
    members: formData.getAll("member").filter((id): id is string => typeof id === "string"),
    values,
    exchangeRate: text(formData, "exchangeRate"),
    exchangeRateOverridden: text(formData, "exchangeRateOverridden") === "true",
  };
}

/** The form-level message: the problem itself when there's only one, or a pointer to the fields. */
function summarize(errors: ExpenseFieldErrors): string {
  const { values, ...fields } = errors;
  const messages = Object.values(fields).filter(Boolean);
  if (messages.length === 1 && fields.split && !values) return `The split doesn't work yet. ${fields.split}`;
  return "Check the highlighted fields.";
}

function refresh(groupId: string) {
  revalidatePath("/groups", "layout");
  revalidatePath(`/groups/${groupId}`, "layout");
}

/**
 * Adds an expense (`expenseId` null) or replaces one. Everything is checked
 * again here against the group as it is now: who's still a member, the
 * amounts, the split and the rate.
 */
export async function saveExpenseAction(
  groupId: string,
  expenseId: string | null,
  _prev: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const user = await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };
  const existing = expenseId ? group.expenses.find((expense) => expense.id === expenseId) : undefined;
  if (expenseId && !existing) return { error: DELETED };

  const now = Date.now();
  const parsed = parseExpenseForm(readForm(formData), {
    groupCurrency: group.currency,
    memberIds: expenseMembers(group, existing).map((member) => member.id),
    today: utcToday(now),
  });
  if (!parsed.ok) return { fieldErrors: parsed.errors, error: summarize(parsed.errors) };

  // A typed category matches an existing one regardless of case; a new one is saved for the group.
  const category = resolveCategory(group, parsed.expense.category);
  if (category.isNew) {
    const added = await addCategory(groupId, category.name);
    if (!added.ok) return { error: added.message };
  }

  const input = {
    ...parsed.expense,
    category: category.name,
    spentAt: spentAtFor(parsed.expense.date, now, existing?.date),
  };
  const result = expenseId ? await updateExpense(groupId, expenseId, input) : await createExpense(groupId, input);
  if (!result.ok) return { error: result.message };
  await noteGuestChange(user);
  refresh(groupId);
  return { done: now };
}

export async function deleteExpenseAction(groupId: string, expenseId: string): Promise<DeleteExpenseState> {
  await requireLiveUser();
  const result = await deleteExpense(groupId, expenseId);
  if (!result.ok) return { error: result.message };
  refresh(groupId);
  return { done: Date.now() };
}
