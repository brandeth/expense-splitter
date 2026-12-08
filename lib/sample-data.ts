import data from "@/data/sample-groups.json";
import type { Group, SampleData } from "@/lib/domain/types";
import { toMinor } from "@/lib/money/units";

/**
 * The guest seed data (5 groups, 43 expenses). The JSON stores amounts in
 * major units (45.5); the app works in integer minor units (4550), so every
 * amount is converted here. Read-only source for the app shell until the
 * data-access layer lands in Phase 3.
 */

/** The JSON's shape: identical to the domain types, but amounts in major units. */
type RawSampleData = SampleData;

export function fromRawGroup(raw: Group): Group {
  return {
    ...raw,
    members: raw.members.map((member) => ({ ...member })),
    expenses: raw.expenses.map((expense) => ({
      ...expense,
      amount: toMinor(expense.amount, expense.currency),
      splits: expense.splits.map((split) => ({ ...split, amount: toMinor(split.amount, expense.currency) })),
    })),
    settlements: raw.settlements.map((settlement) => ({
      ...settlement,
      amount: toMinor(settlement.amount, settlement.currency),
    })),
  };
}

const groups: Group[] = (data as RawSampleData).groups.map(fromRawGroup);

export function getSampleGroups(): Group[] {
  return groups;
}

export function getSampleGroup(id: string): Group | undefined {
  return groups.find((group) => group.id === id);
}
