import { allocate } from "@/lib/money/allocate";
import { isSupportedCurrency } from "@/lib/money/currencies";
import { parseRate } from "@/lib/money/rates";
import { currencyDigits, parseAmount, toMajor } from "@/lib/money/units";
import { CATEGORY_MAX, lastUsedCategory } from "./categories";
import { activeMembers } from "./dashboard";
import { computeSplit } from "./splits";
import type { Expense, Group, Member, Split, SplitType } from "./types";

/**
 * Validation and defaults for the expense form. Pure, so the form's live
 * preview, the server action and the tests all share it. Limits match the
 * database checks.
 */

export const EXPENSE_DESCRIPTION_MAX = 120;
export const EXPENSE_NOTES_MAX = 1000;
export const SPLIT_TYPES: readonly SplitType[] = ["equal", "exact", "percentage", "shares"];

/** Split types where each person gets a typed value. */
export type ValueSplitType = Exclude<SplitType, "equal">;

/** What the form holds, as typed. Amounts and values are strings until they're parsed. */
export type ExpenseFormValues = {
  amount: string;
  currency: string;
  description: string;
  /** YYYY-MM-DD. */
  date: string;
  category: string;
  notes: string;
  paidBy: string;
  splitType: SplitType;
  /** Member ids included in the split. */
  members: string[];
  /** Typed value per member id for the current split type (amount, percentage or shares). */
  values: Record<string, string>;
  exchangeRate: string;
  exchangeRateOverridden: boolean;
};

export type ExpenseFieldErrors = Partial<
  Record<
    "amount" | "currency" | "description" | "date" | "category" | "notes" | "paidBy" | "split" | "exchangeRate",
    string
  >
> & {
  /** Per-member value errors, by member id. */
  values?: Record<string, string>;
};

/** A checked expense, ready to save. */
export type ValidExpense = {
  description: string;
  amount: number;
  currency: string;
  exchangeRate: number;
  exchangeRateOverridden: boolean;
  paidBy: string;
  splitType: SplitType;
  splits: Split[];
  /** YYYY-MM-DD. */
  date: string;
  category: string;
  notes: string | null;
};

export type ExpenseContext = {
  groupCurrency: string;
  /** Members who can pay or share, in group member order (see expenseMembers). */
  memberIds: readonly string[];
  /** Today, YYYY-MM-DD in UTC (dates are shown in UTC). */
  today: string;
};

// ---------------------------------------------------------------------------
// Members and defaults
// ---------------------------------------------------------------------------

/**
 * Who can appear in an expense: the active members, plus, when editing,
 * anyone already in it who has since left (their part of history stays
 * editable). In group member order, which decides who gets leftover cents.
 */
export function expenseMembers(group: Group, expense?: Expense): Member[] {
  const involved = new Set(expense ? [expense.paidBy, ...expense.splits.map((split) => split.memberId)] : []);
  return group.members.filter((member) => !member.removedAt || involved.has(member.id));
}

/** Minor units as the form shows them: 4550 USD -> "45.50", 4850 JPY -> "4850". */
export function minorToInput(minor: number, currency: string): string {
  return toMajor(minor, currency).toFixed(currencyDigits(currency));
}

/**
 * A new expense: today, the group currency, the last category used in the
 * group, paid by you, split equally between everyone.
 */
export function newExpenseValues(group: Group, userId: string, today: string): ExpenseFormValues {
  const members = activeMembers(group);
  const you = members.find((member) => member.userId === userId);
  return {
    amount: "",
    currency: group.currency,
    description: "",
    date: today,
    category: lastUsedCategory(group) ?? "Other",
    notes: "",
    paidBy: (you ?? members[0])?.id ?? "",
    splitType: "equal",
    members: members.map((member) => member.id),
    values: {},
    exchangeRate: "",
    exchangeRateOverridden: false,
  };
}

/** A saved expense, as the form shows it. */
export function editExpenseValues(expense: Expense): ExpenseFormValues {
  return {
    amount: minorToInput(expense.amount, expense.currency),
    currency: expense.currency,
    description: expense.description,
    date: expense.date.slice(0, 10),
    category: expense.category,
    notes: expense.notes ?? "",
    paidBy: expense.paidBy,
    splitType: expense.splitType,
    members: expense.splits.map((split) => split.memberId),
    values: savedValues(expense),
    exchangeRate: String(expense.exchangeRate),
    exchangeRateOverridden: Boolean(expense.exchangeRateOverridden),
  };
}

function savedValues(expense: Expense): Record<string, string> {
  const values: Record<string, string> = {};
  for (const split of expense.splits) {
    if (expense.splitType === "exact") values[split.memberId] = minorToInput(split.amount, expense.currency);
    if (expense.splitType === "percentage") values[split.memberId] = String(split.percentage ?? 0);
    if (expense.splitType === "shares") values[split.memberId] = String(split.shares ?? 0);
  }
  return values;
}

/**
 * Starting values when someone switches to a split type, so the split is
 * valid straight away: the equal split as exact amounts, even percentages
 * (33.34 / 33.33 / 33.33), or one share each.
 */
export function prefillValues(
  type: ValueSplitType,
  totalMinor: number | null,
  currency: string,
  memberIds: readonly string[],
): Record<string, string> {
  const ones = memberIds.map(() => 1);
  let parts: string[];
  if (type === "shares") parts = memberIds.map(() => "1");
  else if (type === "percentage") parts = memberIds.length ? allocate(10_000, ones).map((p) => String(p / 100)) : [];
  else parts = totalMinor && memberIds.length ? allocate(totalMinor, ones).map((m) => minorToInput(m, currency)) : memberIds.map(() => "");
  return Object.fromEntries(memberIds.map((id, i) => [id, parts[i]]));
}

// ---------------------------------------------------------------------------
// Split preview
// ---------------------------------------------------------------------------

export type SplitPreview =
  | { ok: true; splits: Split[] }
  | {
      ok: false;
      /** no-amount: nothing to split yet, which is a prompt rather than an error. */
      code: "no-amount" | "no-members" | "invalid-values" | "mismatch";
      message: string;
      valueErrors?: Record<string, string>;
    };

type ParsedValue = { ok: true; value: number } | { ok: false; message: string };

const ZERO = /^0*\.?0*$/;
const NUMBER = /^(\d+\.?\d*|\.\d+)$/;
/** computeSplit keeps 4 decimals of a percentage or share, as the database does. */
const WEIGHT_DECIMALS = 4;
const MAX_SHARES = 99_999_999;

/** One person's typed value. Blank counts as zero, so only the people who owe need filling in. */
export function parseSplitValue(type: ValueSplitType, raw: string, currency: string): ParsedValue {
  const cleaned = raw.trim().replace(/,/g, "");
  if (cleaned === "" || (type === "exact" && ZERO.test(cleaned))) return { ok: true, value: 0 };

  if (type === "exact") {
    const parsed = parseAmount(cleaned, currency);
    if (parsed.ok) return { ok: true, value: parsed.minor };
    return { ok: false, message: /decimal/.test(parsed.message) ? parsed.message : "Enter an amount, like 12.50." };
  }

  if (!NUMBER.test(cleaned)) {
    return { ok: false, message: type === "percentage" ? "Enter a percentage, like 25." : "Enter a number of shares, like 2." };
  }
  const decimals = cleaned.includes(".") ? cleaned.split(".")[1].length : 0;
  if (decimals > WEIGHT_DECIMALS) return { ok: false, message: `Use at most ${WEIGHT_DECIMALS} decimal places.` };
  const value = Number(cleaned);
  if (type === "percentage" && value > 100) return { ok: false, message: "A percentage can't be more than 100." };
  if (type === "shares" && value > MAX_SHARES) return { ok: false, message: "That's too many shares." };
  return { ok: true, value };
}

/**
 * The total of the typed values for the people in the split, for the table's
 * total row: minor units for exact amounts, a plain number for percentages and
 * shares (rounded to the 4 decimals they're kept at, so 33.33 × 3 reads 99.99).
 * Null while any value can't be read, since a total of the rest would mislead.
 */
export function sumSplitValues(
  type: ValueSplitType,
  values: Readonly<Record<string, string>>,
  memberIds: readonly string[],
  currency: string,
): number | null {
  let sum = 0;
  for (const memberId of memberIds) {
    const parsed = parseSplitValue(type, values[memberId] ?? "", currency);
    if (!parsed.ok) return null;
    sum += parsed.value;
  }
  if (type === "exact") return sum;
  const scale = 10 ** WEIGHT_DECIMALS;
  return Math.round(sum * scale) / scale;
}

/**
 * Each person's share, as the form previews it and the server saves it.
 * `memberIds` are the people in the split, in group member order.
 */
export function previewSplit(
  type: SplitType,
  totalMinor: number | null,
  currency: string,
  memberIds: readonly string[],
  values: Readonly<Record<string, string>>,
): SplitPreview {
  if (memberIds.length === 0) {
    return { ok: false, code: "no-members", message: "Choose at least one person to split with." };
  }
  if (totalMinor === null) {
    return { ok: false, code: "no-amount", message: "Enter the amount to see each person's share." };
  }

  const entries: Array<{ memberId: string; value?: number }> = [];
  const valueErrors: Record<string, string> = {};
  for (const memberId of memberIds) {
    if (type === "equal") {
      entries.push({ memberId });
      continue;
    }
    const parsed = parseSplitValue(type, values[memberId] ?? "", currency);
    if (parsed.ok) entries.push({ memberId, value: parsed.value });
    else valueErrors[memberId] = parsed.message;
  }
  if (Object.keys(valueErrors).length > 0) {
    return { ok: false, code: "invalid-values", message: "Check the highlighted values.", valueErrors };
  }

  const result = computeSplit({ type, total: totalMinor, currency, entries });
  if (result.ok) return { ok: true, splits: result.splits };
  return { ok: false, code: result.error.code === "no-participants" ? "no-members" : "mismatch", message: result.error.message };
}

// ---------------------------------------------------------------------------
// The whole form
// ---------------------------------------------------------------------------

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/** The parts of the form that count as something typed or chosen. */
export type ExpenseDraft = Omit<ExpenseFormValues, "exchangeRate" | "exchangeRateOverridden">;

/**
 * Whether the form differs from how it opened, so leaving it would lose
 * something. The rate is left out: it follows the live rate by itself, so the
 * form reports a typed one separately.
 */
export function expenseChanged(initial: ExpenseDraft, current: ExpenseDraft): boolean {
  const fields = ["amount", "currency", "description", "date", "category", "notes", "paidBy", "splitType"] as const;
  if (fields.some((field) => initial[field] !== current[field])) return true;
  const included = new Set(current.members);
  if (included.size !== initial.members.length || !initial.members.every((id) => included.has(id))) return true;
  // Values don't count for an equal split, which has none.
  return (
    current.splitType !== "equal" &&
    current.members.some((id) => (initial.values[id] ?? "") !== (current.values[id] ?? ""))
  );
}

/**
 * The day after `date` (YYYY-MM-DD): the latest date an expense can have.
 * A day of slack, because the server's "today" is UTC, which can be behind
 * someone's local date.
 */
export function dayAfter(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
}

/**
 * Checks everything the form sent. Returns the expense ready to save, or a
 * plain-language error for each field that needs fixing.
 */
export function parseExpenseForm(
  values: ExpenseFormValues,
  context: ExpenseContext,
): { ok: true; expense: ValidExpense } | { ok: false; errors: ExpenseFieldErrors } {
  const errors: ExpenseFieldErrors = {};

  const description = values.description.trim();
  if (!description) errors.description = "Say what it was for, like “Dinner at Ichiran”.";
  else if (description.length > EXPENSE_DESCRIPTION_MAX) {
    errors.description = `Keep it under ${EXPENSE_DESCRIPTION_MAX} characters.`;
  }

  const currency = values.currency;
  let amount: number | null = null;
  if (!isSupportedCurrency(currency)) errors.currency = "Choose one of the listed currencies.";
  else {
    const parsed = parseAmount(values.amount, currency);
    if (parsed.ok) amount = parsed.minor;
    else errors.amount = values.amount.trim() ? parsed.message : "Enter how much it cost.";
  }

  if (!isRealDate(values.date)) errors.date = "Enter a date, like 2024-03-15.";
  else if (values.date > dayAfter(context.today)) errors.date = "The date can't be in the future.";

  const category = values.category.trim();
  if (!category) errors.category = "Choose a category.";
  else if (category.length > CATEGORY_MAX) errors.category = `Keep the category under ${CATEGORY_MAX} characters.`;

  const notes = values.notes.trim();
  if (notes.length > EXPENSE_NOTES_MAX) errors.notes = `Keep notes under ${EXPENSE_NOTES_MAX} characters.`;

  const eligible = new Set(context.memberIds);
  if (!eligible.has(values.paidBy)) errors.paidBy = "Choose who paid.";

  let exchangeRate = 1;
  let exchangeRateOverridden = false;
  if (isSupportedCurrency(currency) && currency !== context.groupCurrency) {
    const parsed = parseRate(values.exchangeRate);
    if (!values.exchangeRate.trim()) errors.exchangeRate = "Enter the exchange rate.";
    else if (!parsed.ok) errors.exchangeRate = parsed.message;
    else {
      exchangeRate = parsed.rate;
      exchangeRateOverridden = values.exchangeRateOverridden;
    }
  }

  const splitType = SPLIT_TYPES.includes(values.splitType) ? values.splitType : null;
  const chosen = new Set(values.members);
  const memberIds = context.memberIds.filter((id) => chosen.has(id));
  let splits: Split[] = [];
  if (!splitType) errors.split = "Choose how to split it.";
  else if (values.members.some((id) => !eligible.has(id))) {
    errors.split = "Someone in this split is no longer in the group. Check who's included.";
  } else if (amount !== null) {
    const preview = previewSplit(splitType, amount, currency, memberIds, values.values);
    if (preview.ok) splits = preview.splits;
    else {
      errors.split = preview.message;
      if (preview.valueErrors) errors.values = preview.valueErrors;
    }
  } else if (memberIds.length === 0) {
    errors.split = "Choose at least one person to split with.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    expense: {
      description,
      amount: amount as number,
      currency,
      exchangeRate,
      exchangeRateOverridden,
      paidBy: values.paidBy,
      splitType: splitType as SplitType,
      splits,
      date: values.date,
      category,
      notes: notes || null,
    },
  };
}

/**
 * The timestamp to store for a chosen day. Editing an expense without
 * changing its day keeps its time; today gets the current time, so "5 min
 * ago" reads right; any other day is stored at noon UTC.
 */
export function spentAtFor(date: string, now: number, previous?: string): string {
  if (previous && previous.slice(0, 10) === date) return previous;
  const nowIso = new Date(now).toISOString();
  if (nowIso.slice(0, 10) === date) return nowIso;
  return `${date}T12:00:00.000Z`;
}

/** Today in UTC, YYYY-MM-DD: the form's default date. */
export function utcToday(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}
