import { isSupportedCurrency } from "@/lib/money/currencies";

/**
 * Validation for group and member forms. Pure, so the server actions and the
 * tests share it. Limits match the database checks.
 */

export const GROUP_NAME_MAX = 80;
export const GROUP_DESCRIPTION_MAX = 280;
export const MEMBER_NAME_MAX = 80;
export const MAX_MEMBERS = 50;

/** Member avatar colors, from the sample data. New members take the next unused one. */
export const AVATAR_COLORS = [
  "#6366F1",
  "#F59E0B",
  "#EC4899",
  "#14B8A6",
  "#8B5CF6",
  "#F97316",
  "#06B6D4",
  "#10B981",
  "#F43F5E",
  "#3B82F6",
  "#A855F7",
  "#EF4444",
] as const;

/** The first palette color nobody in the group uses yet, cycling once all are taken. */
export function nextAvatarColor(used: readonly string[]): string {
  const taken = new Set(used.map((color) => color.toUpperCase()));
  return AVATAR_COLORS.find((color) => !taken.has(color)) ?? AVATAR_COLORS[used.length % AVATAR_COLORS.length];
}

export type GroupDetails = { name: string; description: string; currency: string };
export type GroupDetailsErrors = Partial<Record<keyof GroupDetails, string>>;

export function validateGroupDetails(input: GroupDetails): GroupDetailsErrors {
  const errors: GroupDetailsErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = "Give the group a name.";
  else if (name.length > GROUP_NAME_MAX) errors.name = `Keep the name under ${GROUP_NAME_MAX} characters.`;
  if (input.description.trim().length > GROUP_DESCRIPTION_MAX) {
    errors.description = `Keep the description under ${GROUP_DESCRIPTION_MAX} characters.`;
  }
  if (!isSupportedCurrency(input.currency)) errors.currency = "Choose one of the listed currencies.";
  return errors;
}

export type MemberInput = { name: string; email: string };
export type MemberErrors = Partial<Record<keyof MemberInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * `existingNames` are the other members' names: two members with the same name
 * would be impossible to tell apart in a split.
 */
export function validateMember(input: MemberInput, existingNames: readonly string[] = []): MemberErrors {
  const errors: MemberErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = "Enter a name.";
  else if (name.length > MEMBER_NAME_MAX) errors.name = `Keep the name under ${MEMBER_NAME_MAX} characters.`;
  else if (existingNames.some((other) => other.trim().toLowerCase() === name.toLowerCase())) {
    errors.name = `There's already someone called ${name} in this group.`;
  }
  const email = input.email.trim();
  if (email && !EMAIL.test(email)) errors.email = "Enter an email address like name@example.com, or leave it empty.";
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}
