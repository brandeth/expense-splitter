import "server-only";
import { notFound } from "next/navigation";
import { getGroup } from "@/lib/data/groups";
import type { Group } from "@/lib/domain/types";

/**
 * Group ids are per-user database ids, so none are known at build time. Cache
 * Components needs at least one param to validate a route, so each page under
 * /groups/[groupId] returns this placeholder, which renders the not-found page;
 * real ids render at request time.
 */
export const PLACEHOLDER_ID = "__placeholder__";

export function placeholderParams() {
  return [{ groupId: PLACEHOLDER_ID }];
}

/** The group for these params, or null for the placeholder and unknown ids. */
export async function findGroup(params: Promise<{ groupId: string }>): Promise<Group | null> {
  const { groupId } = await params;
  return groupId === PLACEHOLDER_ID ? null : getGroup(groupId);
}

/** Like findGroup, but renders the not-found page instead of returning null. */
export async function loadGroup(params: Promise<{ groupId: string }>): Promise<Group> {
  const group = await findGroup(params);
  if (!group) notFound();
  return group;
}
