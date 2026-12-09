import type { Group } from "./types";

/** The spec's predefined categories, in the order the form lists them. */
export const PREDEFINED_CATEGORIES = [
  "Food & Drink",
  "Transport",
  "Accommodation",
  "Housing",
  "Entertainment",
  "Shopping",
  "Utilities",
  "Groceries",
  "Other",
] as const;

export const CATEGORY_MAX = 40;

/** The category of the group's most recent expense, so a new one starts where the last left off. */
export function lastUsedCategory(group: Group): string | null {
  let latest: { date: string; category: string } | null = null;
  for (const expense of group.expenses) {
    if (!latest || expense.date > latest.date) latest = expense;
  }
  return latest?.category ?? null;
}

/**
 * What the category picker offers: the predefined list, then any other
 * category already used in the group (custom ones), then `current` if it's
 * none of those. Custom categories get their own management in Phase 8.
 */
export function categoryOptions(group: Group, current?: string): string[] {
  const options: string[] = [...PREDEFINED_CATEGORIES];
  const add = (category: string | undefined) => {
    if (category && !options.includes(category)) options.push(category);
  };
  for (const expense of group.expenses) add(expense.category);
  add(current);
  return options;
}
