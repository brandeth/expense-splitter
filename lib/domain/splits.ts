import { allocate } from "@/lib/money/allocate";
import { formatMoney } from "@/lib/money/format";
import type { Split, SplitType } from "./types";

/**
 * One participant in a split, in group member order (the order decides who
 * gets leftover cents). `value` means:
 *  - equal: ignored
 *  - exact: the amount in minor units
 *  - percentage: a percentage, e.g. 33.5
 *  - shares: a relative weight, e.g. 2
 */
export type SplitEntry = { memberId: string; value?: number };

export type SplitInput = {
  type: SplitType;
  /** Expense total in minor units. */
  total: number;
  /** ISO 4217 code, for error messages. */
  currency: string;
  entries: SplitEntry[];
};

export type SplitErrorCode =
  | "invalid-total"
  | "no-participants"
  | "duplicate-member"
  | "invalid-value"
  | "exact-mismatch"
  | "percentage-mismatch";

export type SplitError = {
  code: SplitErrorCode;
  /** Plain-language message, ready to show next to the split. */
  message: string;
  /**
   * For exact and percentage mismatches: what's left to assign. Positive
   * means under the total; negative means over it. Minor units for exact,
   * percentage points for percentage.
   */
  remaining?: number;
};

export type SplitResult = { ok: true; splits: Split[] } | { ok: false; error: SplitError };

/** Decimal places kept for percentages and shares (33.3333% is fine). */
const WEIGHT_SCALE = 10_000;
const FULL_PERCENT = 100 * WEIGHT_SCALE;

function fail(code: SplitErrorCode, message: string, remaining?: number): SplitResult {
  return { ok: false, error: { code, message, remaining } };
}

function toScaledWeight(value: number | undefined): number | null {
  if (value === undefined || !Number.isFinite(value) || value < 0) return null;
  return Math.round(value * WEIGHT_SCALE);
}

function formatPercent(scaled: number): string {
  return `${Number((scaled / WEIGHT_SCALE).toFixed(2))}%`;
}

/**
 * Computes each participant's share of an expense, or explains why the split
 * is invalid. Shares always add up to the total exactly.
 *
 * computeSplit({ type: "equal", total: 10000, currency: "USD", entries: [a, b, c] })
 *   -> 3334, 3333, 3333
 */
export function computeSplit({ type, total, currency, entries }: SplitInput): SplitResult {
  if (!Number.isSafeInteger(total) || total <= 0) {
    return fail("invalid-total", "Please enter a valid amount greater than zero.");
  }
  if (entries.length === 0) {
    return fail("no-participants", "Choose at least one person to split with.");
  }
  if (new Set(entries.map((entry) => entry.memberId)).size !== entries.length) {
    return fail("duplicate-member", "Each person can appear in the split only once.");
  }

  switch (type) {
    case "equal": {
      const amounts = allocate(total, entries.map(() => 1));
      return { ok: true, splits: entries.map((entry, i) => ({ memberId: entry.memberId, amount: amounts[i] })) };
    }

    case "exact": {
      const amounts = entries.map((entry) => entry.value);
      if (amounts.some((amount) => amount === undefined || !Number.isSafeInteger(amount) || amount < 0)) {
        return fail("invalid-value", "Enter an amount of zero or more for each person.");
      }
      const assigned = (amounts as number[]).reduce((sum, amount) => sum + amount, 0);
      if (assigned !== total) {
        const remaining = total - assigned;
        const detail =
          remaining > 0
            ? `${formatMoney(remaining, currency)} left to assign`
            : `${formatMoney(-remaining, currency)} too much`;
        return fail(
          "exact-mismatch",
          `The amounts must add up to ${formatMoney(total, currency)}. Currently: ${formatMoney(assigned, currency)} (${detail}).`,
          remaining,
        );
      }
      return {
        ok: true,
        splits: entries.map((entry, i) => ({ memberId: entry.memberId, amount: amounts[i] as number })),
      };
    }

    case "percentage": {
      const weights = entries.map((entry) => toScaledWeight(entry.value));
      if (weights.some((weight) => weight === null)) {
        return fail("invalid-value", "Enter a percentage of zero or more for each person.");
      }
      const assigned = (weights as number[]).reduce((sum, weight) => sum + weight, 0);
      if (assigned !== FULL_PERCENT) {
        return fail(
          "percentage-mismatch",
          `Percentages must add up to 100%. Currently: ${formatPercent(assigned)}.`,
          (FULL_PERCENT - assigned) / WEIGHT_SCALE,
        );
      }
      const amounts = allocate(total, weights as number[]);
      return {
        ok: true,
        splits: entries.map((entry, i) => ({
          memberId: entry.memberId,
          amount: amounts[i],
          percentage: (weights[i] as number) / WEIGHT_SCALE,
        })),
      };
    }

    case "shares": {
      const weights = entries.map((entry) => toScaledWeight(entry.value));
      if (weights.some((weight) => weight === null)) {
        return fail("invalid-value", "Enter a number of shares of zero or more for each person.");
      }
      if ((weights as number[]).every((weight) => weight === 0)) {
        return fail("no-participants", "Give at least one person a share.");
      }
      const amounts = allocate(total, weights as number[]);
      return {
        ok: true,
        splits: entries.map((entry, i) => ({
          memberId: entry.memberId,
          amount: amounts[i],
          shares: (weights[i] as number) / WEIGHT_SCALE,
        })),
      };
    }
  }
}

/** Orders entries by the group's member order, so leftover cents go to the first members. */
export function inMemberOrder<T extends { memberId: string }>(entries: T[], memberIds: string[]): T[] {
  const position = new Map(memberIds.map((id, index) => [id, index]));
  return [...entries].sort(
    (a, b) => (position.get(a.memberId) ?? Infinity) - (position.get(b.memberId) ?? Infinity),
  );
}

/** "$60.00 split 3 ways = $20.00 each", or the range when cents don't divide evenly. */
export function describeEqualSplit(total: number, currency: string, count: number): string {
  if (count <= 0) return "";
  const amounts = allocate(total, Array.from({ length: count }, () => 1));
  const high = formatMoney(amounts[0], currency);
  const low = formatMoney(amounts[amounts.length - 1], currency);
  const ways = count === 1 ? "1 way" : `${count} ways`;
  const each = high === low ? `${high} each` : `${high} or ${low} each`;
  return `${formatMoney(total, currency)} split ${ways} = ${each}`;
}
