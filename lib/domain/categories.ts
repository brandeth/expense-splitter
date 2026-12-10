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

/** One of the spec's nine categories. */
export function isPredefinedCategory(name: string): boolean {
  return (PREDEFINED_CATEGORIES as readonly string[]).includes(name);
}

/**
 * Every category the group knows, in picker order: the predefined list, the
 * group's custom categories (A-Z), then any other category its expenses use.
 */
export function groupCategories(group: Group): string[] {
  const names: string[] = [...PREDEFINED_CATEGORIES];
  const add = (name: string | undefined) => {
    if (name && !names.some((existing) => existing.toLowerCase() === name.toLowerCase())) names.push(name);
  };
  const custom = [...(group.categories ?? [])].map((category) => category.name).sort((a, b) => a.localeCompare(b));
  custom.forEach(add);
  for (const expense of group.expenses) add(expense.category);
  return names;
}

/** What the category picker offers: the group's categories, plus `current` if it's none of those. */
export function categoryOptions(group: Group, current?: string): string[] {
  const options = groupCategories(group);
  if (current && !options.includes(current)) options.push(current);
  return options;
}

/**
 * A typed category name, matched to an existing one regardless of case
 * ("food & drink" is Food & Drink), so the same category isn't added twice.
 * `isNew` means it should be saved as one of the group's custom categories.
 */
export function resolveCategory(group: Group, typed: string): { name: string; isNew: boolean } {
  const name = typed.trim().replace(/\s+/g, " ");
  const existing = groupCategories(group).find((option) => option.toLowerCase() === name.toLowerCase());
  if (existing) {
    const saved = isPredefinedCategory(existing) || (group.categories ?? []).some((c) => c.name === existing);
    return { name: existing, isNew: !saved };
  }
  return { name, isNew: true };
}

/** Checks a custom category name (adding or renaming). `except` is the category being renamed. */
export function validateCategoryName(
  group: Group,
  typed: string,
  except?: string,
): { ok: true; name: string } | { ok: false; message: string } {
  const name = typed.trim().replace(/\s+/g, " ");
  if (!name) return { ok: false, message: "Enter a name for the category." };
  if (name.length > CATEGORY_MAX) return { ok: false, message: `Keep it under ${CATEGORY_MAX} characters.` };
  const clash = groupCategories(group).find(
    (option) => option.toLowerCase() === name.toLowerCase() && option.toLowerCase() !== except?.toLowerCase(),
  );
  if (clash) return { ok: false, message: `There's already a category called ${clash}.` };
  return { ok: true, name };
}
