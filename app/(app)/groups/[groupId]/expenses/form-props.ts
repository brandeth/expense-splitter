import "server-only";
import type { ExpenseFormMember } from "@/components/expenses/expense-form";
import { expenseMembers } from "@/lib/domain/expense-input";
import type { Expense, Group } from "@/lib/domain/types";

/** The people the expense form offers, in group member order. */
export function formMembers(group: Group, userId: string, expense?: Expense): ExpenseFormMember[] {
  return expenseMembers(group, expense).map((member) => ({
    id: member.id,
    name: member.name,
    avatarColor: member.avatarColor,
    isYou: member.userId === userId,
    removed: Boolean(member.removedAt),
  }));
}
