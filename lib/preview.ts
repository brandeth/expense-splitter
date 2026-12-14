import { DEMO_GROUPS, type DemoGroupKey } from "@/lib/domain/demo-groups";
import type { Group } from "@/lib/domain/types";
import { getSampleGroups } from "@/lib/sample-data";

/**
 * The read-only preview at /demo: the sample groups as a guest sees them, with
 * no sign-in, no bot check and no database, so it renders at build time (and a
 * screenshot tool or a first-time visitor sees the app straight away). Like a
 * guest, "you" are the first member of each group.
 */
export const PREVIEW_USER_ID = "preview";

const DAY = 24 * 60 * 60 * 1000;

const KEYS = new Map(Object.entries(DEMO_GROUPS).map(([key, name]) => [name as string, key as DemoGroupKey]));

const groups: Group[] = getSampleGroups().map((group) => ({
  ...group,
  members: group.members.map((member, index) => (index === 0 ? { ...member, userId: PREVIEW_USER_ID } : member)),
}));

/** Every sample group, in the sample data's order. */
export function previewGroups(): Group[] {
  return groups;
}

/** The group's URL key (`japan`). Every sample group has one; a test keeps it so. */
export function previewKey(group: Pick<Group, "name">): DemoGroupKey {
  const key = KEYS.get(group.name);
  if (!key) throw new Error(`No demo key for the sample group "${group.name}"`);
  return key;
}

/** The group for a URL key, or undefined for anything else. */
export function previewGroup(key: string): Group | undefined {
  return groups.find((group) => KEYS.get(group.name) === key);
}

/** `/demo/japan`. */
export function previewHref(group: Pick<Group, "name">): `/demo/${DemoGroupKey}` {
  return `/demo/${previewKey(group)}`;
}

/** The same, for a group id from a shared component's link. */
export function previewHrefById(id: string): string {
  const group = groups.find((candidate) => candidate.id === id);
  return group ? previewHref(group) : "/demo";
}

const latest = Math.max(
  ...groups.flatMap((group) => [
    ...group.expenses.map((expense) => Date.parse(expense.date)),
    ...group.settlements.map((settlement) => Date.parse(settlement.date)),
  ]),
);

/**
 * The preview's "now": noon UTC the day after the latest expense or payment, so
 * relative dates read as a group in use ("Yesterday", "4 days ago"). A fixed
 * time, because a prerender can't read the clock.
 */
export const PREVIEW_NOW = (Math.floor(latest / DAY) + 1) * DAY + DAY / 2;
