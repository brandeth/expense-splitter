import { describe, expect, it } from "vitest";
import { computeBalances } from "@/lib/domain/balances";
import type { Group } from "@/lib/domain/types";
import { getSampleGroups } from "@/lib/sample-data";
import { buildImportPayload, toDomainGroup, type GroupRow, type ImportPayload } from "./mappers";

const USER_ID = "00000000-0000-4000-8000-0000000000aa";

function sequentialIds() {
  let next = 0;
  return () => `id-${String(++next).padStart(4, "0")}`;
}

/** What the database hands back for a payload: the rows regrouped per group. */
function rowsFromPayload(payload: ImportPayload): GroupRow[] {
  return payload.groups.map((group) => ({
    ...group,
    members: payload.members.filter((member) => member.group_id === group.id),
    expenses: payload.expenses
      .filter((expense) => expense.group_id === group.id)
      .map((expense) => ({
        ...expense,
        exchange_rate_overridden: false,
        splits: payload.splits.filter((split) => split.expense_id === expense.id),
      })),
    settlements: payload.settlements.filter((settlement) => settlement.group_id === group.id),
  }));
}

/**
 * A group with every id replaced by its member position, and expenses in date
 * order (the sample JSON isn't sorted), to compare across id schemes.
 */
function shape(group: Group) {
  const memberIndex = new Map(group.members.map((member, index) => [member.id, index]));
  const m = (id: string) => memberIndex.get(id);
  return {
    name: group.name,
    currency: group.currency,
    members: group.members.map(({ name, email, avatarColor }) => ({ name, email, avatarColor })),
    expenses: [...group.expenses]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(({ paidBy, splits, ...expense }) => ({
        ...expense,
        id: undefined,
        paidBy: m(paidBy),
        splits: splits.map(({ memberId, ...split }) => ({ ...split, memberId: m(memberId) })),
      })),
    settlements: group.settlements.map(({ from, to, ...settlement }) => ({
      ...settlement,
      id: undefined,
      from: m(from),
      to: m(to),
    })),
  };
}

describe("buildImportPayload", () => {
  const samples = getSampleGroups();
  const payload = buildImportPayload(samples, { userId: USER_ID, newId: sequentialIds() });

  it("copies every row of the sample data", () => {
    expect(payload.groups).toHaveLength(5);
    expect(payload.members).toHaveLength(samples.reduce((n, g) => n + g.members.length, 0));
    expect(payload.expenses).toHaveLength(43);
    expect(payload.settlements).toHaveLength(6);
    expect(payload.splits).toHaveLength(samples.reduce((n, g) => n + g.expenses.reduce((k, e) => k + e.splits.length, 0), 0));
  });

  it("gives every row a fresh, unique id", () => {
    const ids = [
      ...payload.groups.map((row) => row.id),
      ...payload.members.map((row) => row.id),
      ...payload.expenses.map((row) => row.id),
      ...payload.settlements.map((row) => row.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.some((id) => id.startsWith("grp_") || id.startsWith("mem_") || id.startsWith("exp_"))).toBe(false);
  });

  it("links the user to the first member of each group only", () => {
    const linked = payload.members.filter((member) => member.user_id === USER_ID);
    expect(linked.map((member) => member.name)).toEqual([
      "Alex Chen",
      "Riley Morgan",
      "Mia Torres",
      "Olivia Hayes",
      "Jake Foster",
    ]);
    expect(linked.every((member) => member.position === 0)).toBe(true);
    expect(payload.members.filter((member) => member.user_id !== null)).toHaveLength(5);
  });

  it("keeps name-only members without an email", () => {
    const dev = payload.members.find((member) => member.name.startsWith("Dev"));
    expect(dev?.email).toBeNull();
    expect(dev?.user_id).toBeNull();
  });

  it("keeps every split inside its own group", () => {
    const groupOfMember = new Map(payload.members.map((member) => [member.id, member.group_id]));
    const groupOfExpense = new Map(payload.expenses.map((expense) => [expense.id, expense.group_id]));
    for (const split of payload.splits) {
      expect(groupOfMember.get(split.member_id)).toBe(split.group_id);
      expect(groupOfExpense.get(split.expense_id)).toBe(split.group_id);
    }
  });

  it("keeps each expense's splits summing to its amount", () => {
    for (const expense of payload.expenses) {
      const total = payload.splits
        .filter((split) => split.expense_id === expense.id)
        .reduce((sum, split) => sum + split.amount, 0);
      expect(total, expense.description).toBe(expense.amount);
    }
  });

  it("rejects a reference to a member outside the group", () => {
    const broken = structuredClone(samples[0]);
    broken.expenses[0].paidBy = "mem_nobody";
    expect(() => buildImportPayload([broken], { userId: USER_ID })).toThrow(/unknown member "mem_nobody"/);
  });
});

describe("toDomainGroup", () => {
  const samples = getSampleGroups();
  const payload = buildImportPayload(samples, { userId: USER_ID, newId: sequentialIds() });
  const groups = rowsFromPayload(payload).map(toDomainGroup);

  it("round-trips the sample groups through database rows", () => {
    groups.forEach((group, index) => {
      expect(shape(group)).toEqual(shape(samples[index]));
    });
  });

  it("marks the linked member and gives the same balances", () => {
    groups.forEach((group, index) => {
      expect(group.members[0].userId).toBe(USER_ID);
      expect(group.members.slice(1).every((member) => member.userId === undefined)).toBe(true);
      expect([...computeBalances(group).values()]).toEqual([...computeBalances(samples[index]).values()]);
    });
  });

  it("orders members by position and splits by member order, whatever order rows arrive in", () => {
    const [row] = rowsFromPayload(payload);
    const shuffled: GroupRow = {
      ...row,
      members: [...row.members].reverse(),
      expenses: [...row.expenses].reverse().map((expense) => ({ ...expense, splits: [...expense.splits].reverse() })),
    };
    expect(toDomainGroup(shuffled)).toEqual(toDomainGroup(row));
  });

  it("lists custom categories A-Z, and leaves them out when there are none", () => {
    const [row] = rowsFromPayload(payload);
    expect(toDomainGroup(row)).not.toHaveProperty("categories");
    const group = toDomainGroup({
      ...row,
      categories: [
        { id: "c2", name: "Gifts" },
        { id: "c1", name: "Coffee" },
      ],
    });
    expect(group.categories).toEqual([
      { id: "c1", name: "Coffee" },
      { id: "c2", name: "Gifts" },
    ]);
  });

  it("maps nulls to missing fields and numeric strings to numbers", () => {
    const [row] = rowsFromPayload(payload);
    const expense = {
      ...row.expenses[0],
      exchange_rate: "0.0067" as unknown as number,
      exchange_rate_overridden: true,
      notes: null,
      recurring: null,
    };
    const group = toDomainGroup({ ...row, expenses: [expense], settlements: [] });
    expect(group.expenses[0]).toMatchObject({ exchangeRate: 0.0067, exchangeRateOverridden: true });
    expect(group.expenses[0]).not.toHaveProperty("notes");
    expect(group.expenses[0]).not.toHaveProperty("recurring");
  });
});
