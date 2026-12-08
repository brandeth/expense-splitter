import data from "@/data/sample-groups.json";
import type { Group, SampleData } from "@/lib/domain/types";

/**
 * The guest seed data (5 groups, 43 expenses). Temporary read-only source for
 * the app shell until the data-access layer lands in Phase 3.
 */
const sampleData = data as SampleData;

export function getSampleGroups(): Group[] {
  return sampleData.groups;
}

export function getSampleGroup(id: string): Group | undefined {
  return sampleData.groups.find((group) => group.id === id);
}
