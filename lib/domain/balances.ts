import { allocate } from "@/lib/money/allocate";
import { formatMoney } from "@/lib/money/format";
import { convertMinor } from "@/lib/money/units";
import type { Expense, Group, Settlement } from "./types";

/**
 * Balances below or at this many minor units count as settled: rounding across
 * currencies can leave a residual of a cent (or a yen).
 */
export const SETTLED_THRESHOLD_MINOR = 1;

export function isSettled(minor: number): boolean {
  return Math.abs(minor) <= SETTLED_THRESHOLD_MINOR;
}

/** An expense expressed in the group's currency. */
export type ConvertedExpense = {
  expense: Expense;
  /** Total in group minor units; the payer is credited this. */
  total: number;
  /** Each participant's share in group minor units, in split order. Sums to `total`. */
  shares: Array<{ memberId: string; amount: number }>;
};

/**
 * Converts an expense to the group currency with its stored rate. The total
 * is converted once and then allocated across the splits in proportion to
 * their original amounts, so the converted shares always add up to the
 * converted total (no stray cents from converting each share separately).
 */
export function convertExpense(expense: Expense, groupCurrency: string): ConvertedExpense {
  const total = convertMinor(expense.amount, expense.currency, expense.exchangeRate, groupCurrency);
  const weights = expense.splits.map((split) => split.amount);
  const amounts = weights.some((weight) => weight > 0) ? allocate(total, weights) : weights.map(() => 0);
  return {
    expense,
    total,
    shares: expense.splits.map((split, i) => ({ memberId: split.memberId, amount: amounts[i] })),
  };
}

/** A settlement amount in group minor units. */
export function convertSettlement(settlement: Settlement, groupCurrency: string): number {
  return convertMinor(settlement.amount, settlement.currency, settlement.exchangeRate, groupCurrency);
}

/**
 * Net balance per member in group minor units: positive = owed money,
 * negative = owes money. Every member appears, and the values always sum to 0.
 *
 * Net = paid for expenses - share of expenses + settlements paid - settlements received.
 */
export function computeBalances(group: Group): Map<string, number> {
  const balances = new Map(group.members.map((member) => [member.id, 0]));
  const add = (memberId: string, amount: number) => balances.set(memberId, (balances.get(memberId) ?? 0) + amount);

  for (const expense of group.expenses) {
    const converted = convertExpense(expense, group.currency);
    add(expense.paidBy, converted.total);
    for (const share of converted.shares) add(share.memberId, -share.amount);
  }
  for (const settlement of group.settlements) {
    const amount = convertSettlement(settlement, group.currency);
    add(settlement.from, amount);
    add(settlement.to, -amount);
  }

  return balances;
}

/** "`from` pays (or owes) `to` `amount`", in group minor units. */
export type Debt = { from: string; to: string; amount: number };

function memberPositions(group: Group): Map<string, number> {
  return new Map(group.members.map((member, index) => [member.id, index]));
}

/**
 * Settle-up suggestions: payments that bring every balance to zero, from the
 * net balances. Repeatedly pairs the member who owes the most with the member
 * who is owed the most (ties in member order) and has them settle as much as
 * they can. Produces at most members - 1 payments.
 *
 * This is what "who owes whom" means in the app: in Sarah's Birthday Present
 * the only suggestion is Chloe -> Ben $14.37, even though Chloe and Ben shared
 * expenses with others. Sorted largest first.
 */
export function suggestSettlements(group: Group): Debt[] {
  const position = memberPositions(group);
  const byOwedThenOrder = (a: { id: string; amount: number }, b: { id: string; amount: number }) =>
    b.amount - a.amount || (position.get(a.id) ?? 0) - (position.get(b.id) ?? 0);

  const debtors: Array<{ id: string; amount: number }> = [];
  const creditors: Array<{ id: string; amount: number }> = [];
  for (const [id, balance] of computeBalances(group)) {
    if (isSettled(balance)) continue;
    if (balance < 0) debtors.push({ id, amount: -balance });
    else creditors.push({ id, amount: balance });
  }

  const payments: Debt[] = [];
  while (debtors.length > 0 && creditors.length > 0) {
    debtors.sort(byOwedThenOrder);
    creditors.sort(byOwedThenOrder);
    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.amount, creditor.amount);
    payments.push({ from: debtor.id, to: creditor.id, amount });
    debtor.amount -= amount;
    creditor.amount -= amount;
    if (isSettled(debtor.amount)) debtors.shift();
    if (isSettled(creditor.amount)) creditors.splice(creditors.indexOf(creditor), 1);
  }

  return payments.sort(
    (x, y) =>
      y.amount - x.amount ||
      (position.get(x.from) ?? 0) - (position.get(y.from) ?? 0) ||
      (position.get(x.to) ?? 0) - (position.get(y.to) ?? 0),
  );
}

/**
 * Direct debts: for every pair of members, what one owes the other from the
 * expenses they shared and the settlements between them, without routing
 * through anyone else. Each participant owes the payer their share; a
 * settlement reduces what the payer owed the recipient. Settled pairs are
 * left out. Sorted largest first.
 *
 * Use it to explain where a balance comes from ("from the ryokan and 3 other
 * expenses"); use suggestSettlements for what to pay. These can disagree: in
 * Sarah's Birthday Present, Olivia directly owes Marcus $35.62 even though
 * both are settled overall.
 */
export function computeDirectDebts(group: Group): Debt[] {
  // owed.get(a).get(b) = how much a owes b, before netting the pair.
  const owed = new Map<string, Map<string, number>>();
  const add = (from: string, to: string, amount: number) => {
    if (from === to || amount === 0) return;
    const row = owed.get(from) ?? new Map<string, number>();
    row.set(to, (row.get(to) ?? 0) + amount);
    owed.set(from, row);
  };

  for (const expense of group.expenses) {
    for (const share of convertExpense(expense, group.currency).shares) {
      add(share.memberId, expense.paidBy, share.amount);
    }
  }
  for (const settlement of group.settlements) {
    add(settlement.from, settlement.to, -convertSettlement(settlement, group.currency));
  }

  const order = group.members.map((member) => member.id);
  const position = memberPositions(group);
  const debts: Debt[] = [];
  for (let i = 0; i < order.length; i++) {
    for (let j = i + 1; j < order.length; j++) {
      const a = order[i];
      const b = order[j];
      const net = (owed.get(a)?.get(b) ?? 0) - (owed.get(b)?.get(a) ?? 0);
      if (isSettled(net)) continue;
      debts.push(net > 0 ? { from: a, to: b, amount: net } : { from: b, to: a, amount: -net });
    }
  }

  return debts.sort(
    (x, y) =>
      y.amount - x.amount ||
      (position.get(x.from) ?? 0) - (position.get(y.from) ?? 0) ||
      (position.get(x.to) ?? 0) - (position.get(y.to) ?? 0),
  );
}

export type GroupSummary = {
  /** Sum of all expenses in group minor units (settlements excluded). */
  totalSpent: number;
  expenseCount: number;
  settlementCount: number;
  /** True when every member's balance is within the settled threshold. */
  allSettled: boolean;
};

export function summarizeGroup(group: Group): GroupSummary {
  const totalSpent = group.expenses.reduce(
    (sum, expense) => sum + convertMinor(expense.amount, expense.currency, expense.exchangeRate, group.currency),
    0,
  );
  const balances = computeBalances(group);
  return {
    totalSpent,
    expenseCount: group.expenses.length,
    settlementCount: group.settlements.length,
    allSettled: [...balances.values()].every(isSettled),
  };
}

export type MemberSummary = {
  /** Total of the expenses this member paid for, in group minor units. */
  paid: number;
  /** This member's share of all expenses, in group minor units. */
  share: number;
  /** Net balance including settlements: positive = owed, negative = owes. */
  balance: number;
};

export function summarizeMember(group: Group, memberId: string): MemberSummary {
  let paid = 0;
  let share = 0;
  for (const expense of group.expenses) {
    const converted = convertExpense(expense, group.currency);
    if (expense.paidBy === memberId) paid += converted.total;
    for (const part of converted.shares) if (part.memberId === memberId) share += part.amount;
  }
  return { paid, share, balance: computeBalances(group).get(memberId) ?? 0 };
}

export type SettlementCheck = { ok: true; maxAmount: number } | { ok: false; message: string };

/**
 * Checks a payment before recording it. The payer must currently owe money
 * (negative balance), the recipient must be owed money (positive balance), and
 * the amount must be positive and no more than the smaller of the two, so a
 * payment can never push anyone past zero. Partial payments are fine.
 * `amount` is in group minor units.
 */
export function validateSettlement(
  group: Group,
  { from, to, amount }: { from: string; to: string; amount: number },
): SettlementCheck {
  const name = (id: string) => group.members.find((member) => member.id === id)?.name;
  const payer = name(from);
  const recipient = name(to);

  if (!payer || !recipient) return { ok: false, message: "Choose two members of this group." };
  if (from === to) return { ok: false, message: "Choose two different people." };
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { ok: false, message: "Please enter a valid amount greater than zero." };
  }

  const balances = computeBalances(group);
  const payerOwes = -(balances.get(from) ?? 0);
  const recipientIsOwed = balances.get(to) ?? 0;
  if (isSettled(payerOwes) || payerOwes < 0) return { ok: false, message: `${payer} doesn't owe anything right now.` };
  if (isSettled(recipientIsOwed) || recipientIsOwed < 0) {
    return { ok: false, message: `${recipient} isn't owed anything right now.` };
  }

  const maxAmount = Math.min(payerOwes, recipientIsOwed);
  if (amount > maxAmount) {
    return {
      ok: false,
      message: `That's more than needed. ${payer} can pay ${recipient} up to ${formatMoney(maxAmount, group.currency)}.`,
    };
  }
  return { ok: true, maxAmount };
}
