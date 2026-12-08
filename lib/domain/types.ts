/**
 * Domain types, matching data/sample-groups.json (documented in
 * design-reference/data/README.md). Amounts in this shape are major units
 * (45.5 = $45.50); Phase 2 converts them to integer minor units for math.
 */

/** ISO 4217 code, e.g. "USD", "JPY", "EUR". */
export type CurrencyCode = string;

export type SplitType = "equal" | "exact" | "percentage" | "shares";

export type RecurringFrequency = "weekly" | "biweekly" | "monthly";

export interface Member {
  id: string;
  name: string;
  /** Omitted for name-only members (no account). */
  email?: string;
  /** Hex color for the avatar circle. */
  avatarColor: string;
}

export interface Split {
  memberId: string;
  /** Share in the expense's currency. Splits sum to the expense amount. */
  amount: number;
  /** Only when splitType is "shares". */
  shares?: number;
  /** Only when splitType is "percentage". */
  percentage?: number;
}

export interface Expense {
  id: string;
  description: string;
  /** In `currency`. */
  amount: number;
  currency: CurrencyCode;
  /** Rate from `currency` to the group's default currency, at expense time. */
  exchangeRate: number;
  /** Member id. */
  paidBy: string;
  splitType: SplitType;
  splits: Split[];
  /** ISO 8601. */
  date: string;
  /** One of the predefined categories, or a custom one. */
  category: string;
  notes?: string;
  recurring?: RecurringFrequency;
}

export interface Settlement {
  id: string;
  /** Member id of the payer. */
  from: string;
  /** Member id of the recipient. */
  to: string;
  /** In `currency`. */
  amount: number;
  currency: CurrencyCode;
  /** Rate to the group's default currency. */
  exchangeRate: number;
  /** ISO 8601. */
  date: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  /** Group default currency; balances are computed in it. */
  currency: CurrencyCode;
  /** ISO 8601. */
  createdAt: string;
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
}

export interface SampleData {
  groups: Group[];
}
