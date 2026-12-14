/**
 * The sample groups the landing page offers to open straight away. The key is
 * what the link carries (`/guest?group=japan`); the name is how the guest's own
 * copy of the group is found once the demo is ready.
 */
export const DEMO_GROUPS = {
  japan: "Trip to Japan",
  apartment: "Apartment 4B",
  lunch: "Office Lunch Crew",
} as const;

export type DemoGroupKey = keyof typeof DEMO_GROUPS;

/** The sample group's name for a key from a link or a form, or undefined for anything else. */
export function demoGroupName(key: unknown): string | undefined {
  return typeof key === "string" && Object.hasOwn(DEMO_GROUPS, key) ? DEMO_GROUPS[key as DemoGroupKey] : undefined;
}

/** The link that starts the demo and lands in this sample group. */
export function demoGroupHref(key: DemoGroupKey): `/guest?group=${DemoGroupKey}` {
  return `/guest?group=${key}`;
}
