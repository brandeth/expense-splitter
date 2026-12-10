import { CATEGORY_MAX } from "./categories";
import type { Expense, Group, Settlement } from "./types";

/**
 * Filtering a group's activity by category, date range and member. Filters
 * live in the URL (?category=&from=&to=&member=&role=), so Back and shared
 * links keep them. Pure, so the page, the filter bar and the tests agree.
 */

/** Which side of an expense the member filter looks at. */
export type MemberRole = "either" | "paid" | "included";
export const MEMBER_ROLES: readonly MemberRole[] = ["either", "paid", "included"];

export type ActivityFilter = {
  category: string | null;
  /** YYYY-MM-DD, inclusive, in UTC like every stored date. */
  from: string | null;
  to: string | null;
  member: string | null;
  role: MemberRole;
};

export const NO_FILTER: ActivityFilter = { category: null, from: null, to: null, member: null, role: "either" };

export type SearchParams = Record<string, string | string[] | undefined>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/** The UTC calendar day of a stored timestamp. */
export function utcDay(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** Reads a filter from the URL, dropping anything that doesn't make sense for this group. */
export function parseFilter(params: SearchParams, group: Group): ActivityFilter {
  const category = first(params.category);
  let from = first(params.from);
  let to = first(params.to);
  const member = first(params.member);
  const role = first(params.role) as MemberRole;

  from = isIsoDate(from) ? from : "";
  to = isIsoDate(to) ? to : "";
  if (from && to && from > to) [from, to] = [to, from];

  return {
    category: category && category.length <= CATEGORY_MAX ? category : null,
    from: from || null,
    to: to || null,
    member: group.members.some((m) => m.id === member) ? member : null,
    role: MEMBER_ROLES.includes(role) ? role : "either",
  };
}

/** The filter as a query string ("?category=Transport&from=..."), or "" when nothing is filtered. */
export function filterQuery(filter: ActivityFilter): string {
  const params = new URLSearchParams();
  if (filter.category) params.set("category", filter.category);
  if (filter.from) params.set("from", filter.from);
  if (filter.to) params.set("to", filter.to);
  if (filter.member) {
    params.set("member", filter.member);
    if (filter.role !== "either") params.set("role", filter.role);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function isFiltering(filter: ActivityFilter): boolean {
  return Boolean(filter.category || filter.from || filter.to || filter.member);
}

function inRange(iso: string, filter: ActivityFilter): boolean {
  const day = utcDay(iso);
  return (!filter.from || day >= filter.from) && (!filter.to || day <= filter.to);
}

export function matchesExpense(expense: Expense, filter: ActivityFilter): boolean {
  if (filter.category && expense.category !== filter.category) return false;
  if (!inRange(expense.date, filter)) return false;
  if (filter.member) {
    const paid = expense.paidBy === filter.member;
    const included = expense.splits.some((split) => split.memberId === filter.member);
    if (filter.role === "paid" && !paid) return false;
    if (filter.role === "included" && !included) return false;
    if (filter.role === "either" && !paid && !included) return false;
  }
  return true;
}

/**
 * Payments have no category, so a category filter hides them. Otherwise they
 * follow the dates, and a member filter keeps the payments they made or got.
 */
export function matchesSettlement(settlement: Settlement, filter: ActivityFilter): boolean {
  if (filter.category) return false;
  if (!inRange(settlement.date, filter)) return false;
  if (filter.member && settlement.from !== filter.member && settlement.to !== filter.member) return false;
  return true;
}

/**
 * The group with only the matching expenses and payments, for the activity
 * list and the category breakdown. Never use it for balances: those always
 * cover the whole group.
 */
export function applyFilter(group: Group, filter: ActivityFilter): Group {
  if (!isFiltering(filter)) return group;
  return {
    ...group,
    expenses: group.expenses.filter((expense) => matchesExpense(expense, filter)),
    settlements: group.settlements.filter((settlement) => matchesSettlement(settlement, filter)),
  };
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function lastDayOfMonth(month: string): string {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m, 0)).toISOString().slice(0, 10);
}

export type DatePreset = { label: string; from: string; to: string };

/** One preset per month that has expenses or payments, newest first: "March 2024". */
export function monthPresets(group: Group): DatePreset[] {
  const months = new Set([...group.expenses, ...group.settlements].map((item) => utcDay(item.date).slice(0, 7)));
  return [...months]
    .sort((a, b) => b.localeCompare(a))
    .map((month) => ({
      label: monthFormat.format(new Date(`${month}-01T00:00:00Z`)),
      from: `${month}-01`,
      to: lastDayOfMonth(month),
    }));
}

/** "March 2024" for a whole month, otherwise "Mar 1, 2024 – Mar 15, 2024", "From …" or "Until …". */
export function describeRange(from: string | null, to: string | null): string | null {
  const day = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));
  if (from && to) {
    if (from.endsWith("-01") && to === lastDayOfMonth(from.slice(0, 7))) {
      return monthFormat.format(new Date(`${from}T00:00:00Z`));
    }
    return from === to ? day(from) : `${day(from)} – ${day(to)}`;
  }
  if (from) return `From ${day(from)}`;
  if (to) return `Until ${day(to)}`;
  return null;
}

/** "paid by Alex Chen", "including you", "paid by or including Sam Rivera". */
export function describeMember(group: Group, filter: ActivityFilter, userId?: string): string | null {
  const member = group.members.find((m) => m.id === filter.member);
  if (!member) return null;
  const name = member.userId && member.userId === userId ? "you" : member.name;
  if (filter.role === "paid") return `paid by ${name}`;
  if (filter.role === "included") return `including ${name}`;
  return `paid by or including ${name}`;
}

export type FilterChip = { key: "category" | "date" | "member"; label: string };

/** One removable chip per active filter, in reading order. */
export function filterChips(group: Group, filter: ActivityFilter, userId?: string): FilterChip[] {
  const chips: FilterChip[] = [];
  if (filter.category) chips.push({ key: "category", label: filter.category });
  const range = describeRange(filter.from, filter.to);
  if (range) chips.push({ key: "date", label: range });
  const member = describeMember(group, filter, userId);
  if (member) chips.push({ key: "member", label: member });
  return chips;
}

/** The active filters in words, in reading order: ["Food & Drink", "March 2024", "paid by Alex Chen"]. */
export function describeFilter(group: Group, filter: ActivityFilter, userId?: string): string[] {
  return filterChips(group, filter, userId).map((chip) => chip.label);
}
