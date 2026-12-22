import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpenseFormSkeleton, ExpensePageHeader } from "@/components/expenses/expense-page";
import { LeaveGuard } from "@/components/ui/leave-guard";
import { requireUser } from "@/lib/data/auth";
import { getExchangeRates } from "@/lib/data/rates";
import { getNow } from "@/lib/data/time";
import { categoryOptions } from "@/lib/domain/categories";
import { dayAfter, editExpenseValues, utcToday } from "@/lib/domain/expense-input";
import type { Expense, Group } from "@/lib/domain/types";
import { findGroup, PLACEHOLDER_ID } from "../../../load-group";
import { formMembers } from "../../form-props";

type Params = Promise<{ groupId: string; expenseId: string }>;

// Ids are per-user database ids; see load-group.ts.
export function generateStaticParams() {
  return [{ groupId: PLACEHOLDER_ID, expenseId: PLACEHOLDER_ID }];
}

async function findExpense(params: Params): Promise<{ group: Group; expense: Expense } | null> {
  const [group, { expenseId }] = await Promise.all([findGroup(params), params]);
  const expense = group?.expenses.find((candidate) => candidate.id === expenseId);
  return group && expense ? { group, expense } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/groups/[groupId]/expenses/[expenseId]/edit">): Promise<Metadata> {
  const found = await findExpense(params);
  return { title: found ? `Edit ${found.expense.description} · ${found.group.name}` : "Expense not found" };
}

export default function EditExpensePage({ params }: PageProps<"/groups/[groupId]/expenses/[expenseId]/edit">) {
  return (
    <Suspense fallback={<ExpenseFormSkeleton />}>
      <EditExpense params={params} />
    </Suspense>
  );
}

async function EditExpense({ params }: { params: Params }) {
  const found = await findExpense(params);
  if (!found) notFound();
  const { group, expense } = found;
  const [user, now, rates] = await Promise.all([requireUser(), getNow(), getExchangeRates()]);

  return (
    <LeaveGuard title="Discard your changes?" description="They haven't been saved. The expense stays as it was.">
      <ExpensePageHeader group={group} title="Edit expense" />
      <div className="mt-4 md:mt-8">
        <ExpenseForm
          groupId={group.id}
          groupCurrency={group.currency}
          expenseId={expense.id}
          initial={editExpenseValues(expense)}
          members={formMembers(group, user.id, expense)}
          categories={categoryOptions(group, expense.category)}
          rates={rates}
          now={now}
          maxDate={dayAfter(utcToday(now))}
        />
      </div>
    </LeaveGuard>
  );
}
