/**
 * Domain types. Same shape as data/sample-groups.json (documented in
 * design-reference/data/README.md), except that every money amount here is an
 * integer in minor units of its currency (4550 = $45.50, 4850 = ¥4,850).
 * lib/sample-data.ts converts the JSON's major units on load.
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
  /** The account linked to this member, if any. Used to tell who "you" are. */
  userId?: string;
  /** Set when the member was removed from the group (only possible at a zero balance). Kept for history. */
  removedAt?: string;
}

export interface Split {
  memberId: string;
  /** Share in minor units of the expense's currency. Splits sum to the expense amount. */
  amount: number;
  /** Only when splitType is "shares". */
  shares?: number;
  /** Only when splitType is "percentage". */
  percentage?: number;
}

export interface Expense {
  id: string;
  description: string;
  /** Minor units of `currency`. */
  amount: number;
  currency: CurrencyCode;
  /** Rate from `currency` to the group's default currency, at expense time. */
  exchangeRate: number;
  /** True when the user typed the rate instead of taking the fetched one. */
  exchangeRateOverridden?: boolean;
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
  /** Minor units of `currency`. */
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
  /** Account that created the group; only they can delete it. */
  createdBy?: string;
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
  /** The group's custom categories, by name. The predefined ones aren't listed. */
  categories?: CustomCategory[];
}

/** A category a group added to the predefined list. */
export interface CustomCategory {
  id: string;
  name: string;
}

export interface SampleData {
  groups: Group[];
}
