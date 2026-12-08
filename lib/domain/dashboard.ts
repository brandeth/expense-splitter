import { allocate } from "@/lib/money/allocate";
import { convertMinor, currencyDigits, toMinor } from "@/lib/money/units";
import {
  computeBalances,
  convertSettlement,
  isSettled,
  suggestSettlements,
  summarizeGroup,
  summarizeMember,
  type Debt,
} from "./balances";
import type { Expense, Group, Member, Settlement } from "./types";

/**
 * Read models for the home and group dashboards, built on the balance engine.
 * Pure: every figure is in integer minor units of the group's currency.
 */

/** The member of `group` linked to the signed-in user, if any. */
export function findYou(group: Group, userId: string): Member | undefined {
  return group.members.find((member) => member.userId === userId);
}

/** Members still in the group (removed members stay only for history). */
export function activeMembers(group: Group): Member[] {
  return group.members.filter((member) => !member.removedAt);
}

export type YourPosition = {
  member: Member;
  /** What you paid for, converted to the group currency. */
  paid: number;
  /** Your share of all expenses. */
  share: number;
  /** Positive: you're owed. Negative: you owe. */
  balance: number;
};

export function yourPosition(group: Group, userId: string): YourPosition | null {
  const member = findYou(group, userId);
  if (!member) return null;
  return { member, ...summarizeMember(group, member.id) };
}

export type GroupCardData = {
  group: Group;
  totalSpent: number;
  expenseCount: number;
  allSettled: boolean;
  /** Null when you aren't a member of the group. */
  yourBalance: number | null;
};

export function groupCard(group: Group, userId: string): GroupCardData {
  const summary = summarizeGroup(group);
  const you = findYou(group, userId);
  return {
    group,
    totalSpent: summary.totalSpent,
    expenseCount: summary.expenseCount,
    allSettled: summary.allSettled,
    yourBalance: you ? (computeBalances(group).get(you.id) ?? 0) : null,
  };
}

// ---------------------------------------------------------------------------
// Totals across groups
// ---------------------------------------------------------------------------

export type CurrencyTotals = {
  currency: string;
  /** What you owe, summed over groups where you owe (positive number). */
  owe: number;
  /** What you're owed, summed over groups where you're owed. */
  owed: number;
  /** owed - owe. */
  net: number;
  /** Your share of all expenses. */
  yourSpending: number;
  /** Distinct people you'd pay, per the settle-up suggestions. */
  oweToCount: number;
  /** Distinct people who'd pay you. */
  owedByCount: number;
};

/**
 * Totals across your groups, one entry per group currency, never converted:
 * mixing currencies would need live rates. Currencies are ordered by how many
 * of your groups use them, then by code.
 */
export function totalsByCurrency(groups: Group[], userId: string): CurrencyTotals[] {
  const byCurrency = new Map<string, CurrencyTotals & { groups: number; oweTo: Set<string>; owedBy: Set<string> }>();

  for (const group of groups) {
    const you = yourPosition(group, userId);
    if (!you) continue;

    let entry = byCurrency.get(group.currency);
    if (!entry) {
      entry = {
        currency: group.currency,
        owe: 0,
        owed: 0,
        net: 0,
        yourSpending: 0,
        oweToCount: 0,
        owedByCount: 0,
        groups: 0,
        oweTo: new Set(),
        owedBy: new Set(),
      };
      byCurrency.set(group.currency, entry);
    }

    entry.groups += 1;
    entry.yourSpending += you.share;
    if (!isSettled(you.balance)) {
      if (you.balance < 0) entry.owe += -you.balance;
      else entry.owed += you.balance;
    }

    const name = (id: string) => group.members.find((member) => member.id === id)?.name.trim().toLowerCase() ?? id;
    for (const debt of suggestSettlements(group)) {
      if (debt.from === you.member.id) entry.oweTo.add(name(debt.to));
      if (debt.to === you.member.id) entry.owedBy.add(name(debt.from));
    }
  }

  return [...byCurrency.values()]
    .sort((a, b) => b.groups - a.groups || a.currency.localeCompare(b.currency))
    .map(({ currency, owe, owed, yourSpending, oweTo, owedBy }) => ({
      currency,
      owe,
      owed,
      net: owed - owe,
      yourSpending,
      oweToCount: oweTo.size,
      owedByCount: owedBy.size,
    }));
}

// ---------------------------------------------------------------------------
// Settle-up suggestions
// ---------------------------------------------------------------------------

/**
 * Debts too small to nudge about (the patterns guide: don't suggest settling
 * under $1). One major unit, or 100 for zero-decimal currencies like JPY.
 */
export function isSmallDebt(amount: number, currency: string): boolean {
  const threshold = currencyDigits(currency) === 0 ? 100 : toMinor(1, currency);
  return amount < threshold;
}

export type Suggestion = Debt & {
  group: Group;
  fromMember: Member;
  toMember: Member;
  /** "you-pay": you're the payer; "you-receive": you're paid; "others": neither. */
  role: "you-pay" | "you-receive" | "others";
  small: boolean;
};

/** A group's settle-up suggestions, the ones involving you first. */
export function groupSuggestions(group: Group, userId: string): Suggestion[] {
  const you = findYou(group, userId);
  const member = (id: string) => group.members.find((m) => m.id === id)!;
  const rank = { "you-pay": 0, "you-receive": 1, others: 2 } as const;

  return suggestSettlements(group)
    .map((debt): Suggestion => ({
      ...debt,
      group,
      fromMember: member(debt.from),
      toMember: member(debt.to),
      role: you && debt.from === you.id ? "you-pay" : you && debt.to === you.id ? "you-receive" : "others",
      small: isSmallDebt(debt.amount, group.currency),
    }))
    .sort((a, b) => rank[a.role] - rank[b.role]);
}

/** Suggestions across groups that involve you and are worth a nudge. */
export function yourSuggestions(groups: Group[], userId: string): Suggestion[] {
  return groups.flatMap((group) =>
    groupSuggestions(group, userId).filter((suggestion) => suggestion.role !== "others" && !suggestion.small),
  );
}

// ---------------------------------------------------------------------------
// Spending by category
// ---------------------------------------------------------------------------

export type CategoryTotal = {
  category: string;
  /** Converted to the groups' shared currency. */
  amount: number;
  expenseCount: number;
  /** Share of the total in tenths of a percent (0-1000). The shares add up to exactly 1000. */
  permille: number;
};

/**
 * Spending per category, largest first. All groups must share a currency;
 * expenses are converted with their stored rate.
 */
export function categoryBreakdown(groups: Group[]): CategoryTotal[] {
  const currencies = new Set(groups.map((group) => group.currency));
  if (currencies.size > 1) throw new Error("categoryBreakdown: groups must share one currency");

  const totals = new Map<string, { amount: number; expenseCount: number }>();
  for (const group of groups) {
    for (const expense of group.expenses) {
      const amount = convertMinor(expense.amount, expense.currency, expense.exchangeRate, group.currency);
      const entry = totals.get(expense.category) ?? { amount: 0, expenseCount: 0 };
      entry.amount += amount;
      entry.expenseCount += 1;
      totals.set(expense.category, entry);
    }
  }

  const rows = [...totals.entries()]
    .map(([category, entry]) => ({ category, ...entry }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));
  const grand = rows.reduce((sum, row) => sum + row.amount, 0);
  const permille = grand > 0 ? allocate(1000, rows.map((row) => row.amount)) : rows.map(() => 0);
  return rows.map((row, index) => ({ ...row, permille: permille[index] }));
}

// ---------------------------------------------------------------------------
// Activity
// ---------------------------------------------------------------------------

export type ActivityItem =
  | { kind: "expense"; id: string; date: string; group: Group; expense: Expense; amountInGroupCurrency: number }
  | { kind: "settlement"; id: string; date: string; group: Group; settlement: Settlement; amountInGroupCurrency: number };

/** Expenses and settlements from the given groups, newest first. */
export function activityFeed(groups: Group[]): ActivityItem[] {
  const items: ActivityItem[] = [];
  for (const group of groups) {
    for (const expense of group.expenses) {
      items.push({
        kind: "expense",
        id: expense.id,
        date: expense.date,
        group,
        expense,
        amountInGroupCurrency: convertMinor(expense.amount, expense.currency, expense.exchangeRate, group.currency),
      });
    }
    for (const settlement of group.settlements) {
      items.push({
        kind: "settlement",
        id: settlement.id,
        date: settlement.date,
        group,
        settlement,
        amountInGroupCurrency: convertSettlement(settlement, group.currency),
      });
    }
  }
  return items.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.id.localeCompare(b.id));
}

/** Member balances in member order, active members only (removed ones are always at zero). */
export function memberBalances(group: Group): Array<{ member: Member; balance: number }> {
  const balances = computeBalances(group);
  return activeMembers(group).map((member) => ({ member, balance: balances.get(member.id) ?? 0 }));
}
