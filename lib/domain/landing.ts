import { computeDirectDebts, convertExpense, suggestSettlements, type Debt } from "@/lib/domain/balances";
import { categoryBreakdown, memberBalances, type CategoryTotal } from "@/lib/domain/dashboard";
import type { Expense, Group, Member } from "@/lib/domain/types";
import { splitEvenly } from "@/lib/money/allocate";

/**
 * Figures for the landing page, worked out from a sample group with the same
 * code the app uses, so the marketing numbers are real ones.
 */
export type LandingPreview = {
  group: Pick<Group, "id" | "name" | "currency">;
  members: Member[];
  /** The member the visitor plays in the demo (the group's first member). */
  you: Member;
  yourBalance: number;
  balances: Array<{ member: Member; balance: number }>;
  /** Newest first. */
  recent: Array<{ expense: Expense; payer: Member; converted: number }>;
  /** Yours first, as on the group page. */
  suggestions: Debt[];
  /** Pairwise debts before netting, to compare with `suggestions`. */
  directDebtCount: number;
  categories: CategoryTotal[];
  totalSpent: number;
  /** The newest expense in another currency, for the currency highlight. */
  foreign?: { expense: Expense; converted: number };
};

export function landingPreview(group: Group, recentCount = 3): LandingPreview {
  const [you] = group.members;
  if (!you) throw new Error("landingPreview: the group has no members");
  const byId = new Map(group.members.map((member) => [member.id, member]));

  const newestFirst = [...group.expenses].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  );
  const converted = (expense: Expense) => convertExpense(expense, group.currency).total;

  const balances = memberBalances(group);
  const categories = categoryBreakdown([group]);
  const foreign = newestFirst.find((expense) => expense.currency !== group.currency);

  return {
    group: { id: group.id, name: group.name, currency: group.currency },
    members: group.members,
    you,
    yourBalance: balances.find((row) => row.member.id === you.id)?.balance ?? 0,
    balances,
    recent: newestFirst.slice(0, recentCount).map((expense) => ({
      expense,
      payer: byId.get(expense.paidBy) ?? you,
      converted: converted(expense),
    })),
    suggestions: suggestSettlements(group).sort(
      (a, b) => Number(b.from === you.id || b.to === you.id) - Number(a.from === you.id || a.to === you.id),
    ),
    directDebtCount: computeDirectDebts(group).length,
    categories,
    totalSpent: categories.reduce((sum, row) => sum + row.amount, 0),
    foreign: foreign && { expense: foreign, converted: converted(foreign) },
  };
}

/** The split example on the landing page: $100.00 three ways is $33.34, $33.33, $33.33. */
export const SPLIT_EXAMPLE = { total: 10_000, currency: "USD", shares: splitEvenly(10_000, 3) } as const;
