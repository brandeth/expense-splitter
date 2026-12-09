import { Suspense } from "react";
import type { Metadata } from "next";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpenseFormSkeleton, ExpensePageHeader } from "@/components/expenses/expense-page";
import { requireUser } from "@/lib/data/auth";
import { getExchangeRates } from "@/lib/data/rates";
import { getNow } from "@/lib/data/time";
import { categoryOptions } from "@/lib/domain/categories";
import { dayAfter, newExpenseValues, utcToday } from "@/lib/domain/expense-input";
import { findGroup, loadGroup, placeholderParams } from "../../load-group";
import { formMembers } from "../form-props";

export const generateStaticParams = placeholderParams;

export async function generateMetadata({ params }: PageProps<"/groups/[groupId]/expenses/new">): Promise<Metadata> {
  const group = await findGroup(params);
  return { title: group ? `New expense · ${group.name}` : "Group not found" };
}

export default function NewExpensePage({ params }: PageProps<"/groups/[groupId]/expenses/new">) {
  return (
    <Suspense fallback={<ExpenseFormSkeleton />}>
      <NewExpense params={params} />
    </Suspense>
  );
}

async function NewExpense({ params }: { params: Promise<{ groupId: string }> }) {
  const group = await loadGroup(params);
  const [user, now, rates] = await Promise.all([requireUser(), getNow(), getExchangeRates()]);
  const today = utcToday(now);
  const initial = newExpenseValues(group, user.id, today);

  return (
    <>
      <ExpensePageHeader group={group} title="New expense" />
      <div className="mt-8 max-w-content">
        <ExpenseForm
          groupId={group.id}
          groupCurrency={group.currency}
          expenseId={null}
          initial={initial}
          members={formMembers(group, user.id)}
          categories={categoryOptions(group, initial.category)}
          rates={rates}
          now={now}
          maxDate={dayAfter(today)}
        />
      </div>
    </>
  );
}
