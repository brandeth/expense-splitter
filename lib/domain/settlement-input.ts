import { isSupportedCurrency } from "@/lib/money/currencies";
import { formatMoney } from "@/lib/money/format";
import { parseRate } from "@/lib/money/rates";
import { convertMinor, parseAmount } from "@/lib/money/units";
import { computeBalances, convertSettlement, isSettled, SETTLED_THRESHOLD_MINOR, validateSettlement } from "./balances";
import { dayAfter } from "./expense-input";
import type { Group, Member, Settlement } from "./types";

/**
 * Recording a payment between two members: who can pay whom, what a payment
 * does to their balances, and checking what the form sent. Pure, so the
 * dialog's live preview and the server action agree.
 */

/** Members who owe money right now: the possible payers. In member order. */
export function payersOf(group: Group): Member[] {
  const balances = computeBalances(group);
  return group.members.filter((member) => {
    const balance = balances.get(member.id) ?? 0;
    return balance < 0 && !isSettled(balance);
  });
}

/** Members who are owed money right now: the possible recipients. In member order. */
export function recipientsOf(group: Group): Member[] {
  const balances = computeBalances(group);
  return group.members.filter((member) => {
    const balance = balances.get(member.id) ?? 0;
    return balance > 0 && !isSettled(balance);
  });
}

/** The most `from` can pay `to` (group minor units), or null when they can't settle with each other. */
export function maxPayment(group: Group, from: string, to: string): number | null {
  const check = validateSettlement(group, { from, to, amount: 1 });
  return check.ok ? check.maxAmount : null;
}

export type PaymentEffect = {
  from: { before: number; after: number };
  to: { before: number; after: number };
};

/** Both people's balances before and after a payment of `amount` (group minor units). */
export function paymentEffect(group: Group, from: string, to: string, amount: number): PaymentEffect {
  const balances = computeBalances(group);
  const fromBefore = balances.get(from) ?? 0;
  const toBefore = balances.get(to) ?? 0;
  return {
    from: { before: fromBefore, after: fromBefore + amount },
    to: { before: toBefore, after: toBefore - amount },
  };
}

/** The group as it will be once `settlement` is recorded. */
export function withSettlement(group: Group, settlement: Settlement): Group {
  return { ...group, settlements: [...group.settlements, settlement] };
}

/** Every balance in the group is at zero. */
export function isAllSettled(group: Group): boolean {
  return [...computeBalances(group).values()].every(isSettled);
}

/** How many payments a group has recorded, and how much they moved (group minor units). */
export function settlementTotals(group: Group): { count: number; moved: number } {
  return {
    count: group.settlements.length,
    moved: group.settlements.reduce((sum, settlement) => sum + convertSettlement(settlement, group.currency), 0),
  };
}

// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

export type SettlementFormValues = {
  from: string;
  to: string;
  amount: string;
  currency: string;
  /** YYYY-MM-DD. */
  date: string;
  exchangeRate: string;
  exchangeRateOverridden: boolean;
  /**
   * The debt the payment is against, in group minor units: the suggestion's
   * amount when recorded from one. Only used to say what's left; it's capped
   * at what the two can actually settle.
   */
  debt: string;
};

export type SettlementFieldErrors = Partial<Record<"who" | "amount" | "currency" | "date" | "exchangeRate", string>>;

export type ValidSettlement = {
  from: string;
  to: string;
  /** Minor units of `currency`. */
  amount: number;
  currency: string;
  exchangeRate: number;
  /** YYYY-MM-DD. */
  date: string;
  /** The amount in group minor units. */
  converted: number;
  /** What's still owed on the debt afterwards, in group minor units (0 when it's paid in full). */
  remaining: number;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/**
 * Checks a payment against the group as it is now. A payment may overshoot
 * the debt by one minor unit, because converting from another currency can
 * round up by that much; balances treat a residual of one unit as settled.
 */
export function parseSettlementForm(
  values: SettlementFormValues,
  group: Group,
  today: string,
): { ok: true; settlement: ValidSettlement } | { ok: false; errors: SettlementFieldErrors } {
  const errors: SettlementFieldErrors = {};
  const name = (id: string) => group.members.find((member) => member.id === id)?.name ?? "That person";

  const max = maxPayment(group, values.from, values.to);
  if (max === null) {
    const check = validateSettlement(group, { from: values.from, to: values.to, amount: 1 });
    errors.who = check.ok ? undefined : check.message;
  }

  let amount: number | null = null;
  const currency = values.currency;
  if (!isSupportedCurrency(currency)) errors.currency = "Choose one of the listed currencies.";
  else {
    const parsed = parseAmount(values.amount, currency);
    if (parsed.ok) amount = parsed.minor;
    else errors.amount = values.amount.trim() ? parsed.message : "Enter how much was paid.";
  }

  let exchangeRate = 1;
  if (isSupportedCurrency(currency) && currency !== group.currency) {
    const parsed = parseRate(values.exchangeRate);
    if (!values.exchangeRate.trim()) errors.exchangeRate = "Enter the exchange rate.";
    else if (!parsed.ok) errors.exchangeRate = parsed.message;
    else exchangeRate = parsed.rate;
  }

  if (!isRealDate(values.date)) errors.date = "Enter a date, like 2024-03-15.";
  else if (values.date > dayAfter(today)) errors.date = "The date can't be in the future.";

  let converted = 0;
  if (amount !== null && max !== null && !errors.exchangeRate) {
    converted = convertMinor(amount, currency, exchangeRate, group.currency);
    if (converted <= 0) errors.amount = "That's less than the smallest amount in this group's currency.";
    else if (converted > max + SETTLED_THRESHOLD_MINOR) {
      const inGroup = currency === group.currency ? "" : ` (in ${group.currency})`;
      errors.amount = `That's more than needed. ${name(values.from)} can pay ${name(values.to)} up to ${formatMoney(max, group.currency)}${inGroup}.`;
    }
  }

  if (Object.values(errors).some(Boolean)) return { ok: false, errors };

  const posted = Number(values.debt);
  const debt = Number.isSafeInteger(posted) && posted > 0 ? Math.min(posted, max as number) : (max as number);
  const left = debt - converted;
  return {
    ok: true,
    settlement: {
      from: values.from,
      to: values.to,
      amount: amount as number,
      currency,
      exchangeRate,
      date: values.date,
      converted,
      remaining: left > SETTLED_THRESHOLD_MINOR ? left : 0,
    },
  };
}

/**
 * The confirmation for a recorded payment: "Jordan Park paid you $20.00."
 * plus "$196.46 still to go." for a partial payment.
 */
export function paymentSentence({
  fromName,
  toName,
  fromIsYou,
  toIsYou,
  amount,
}: {
  fromName: string;
  toName: string;
  fromIsYou: boolean;
  toIsYou: boolean;
  /** Already formatted, e.g. "$20.00". */
  amount: string;
}): string {
  const payer = fromIsYou ? "You" : fromName;
  const recipient = toIsYou ? "you" : toName;
  return `${payer} paid ${recipient} ${amount}.`;
}
