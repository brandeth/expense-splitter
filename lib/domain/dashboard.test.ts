import { describe, expect, it } from "vitest";
import { getSampleGroup, getSampleGroups } from "@/lib/sample-data";
import { summarizeGroup } from "./balances";
import {
  activityFeed,
  categoryBreakdown,
  groupCard,
  groupSuggestions,
  isSmallDebt,
  memberBalances,
  totalsByCurrency,
  yourPosition,
  yourSuggestions,
} from "./dashboard";
import type { Group } from "./types";

const USER = "user-1";

/** The sample groups with the user linked to the first member of each, as the guest demo does. */
function asYou(group: Group): Group {
  return { ...group, members: group.members.map((member, i) => (i === 0 ? { ...member, userId: USER } : member)) };
}

const groups = getSampleGroups().map(asYou);
const japan = asYou(getSampleGroup("grp_japan_2024")!);

describe("yourPosition", () => {
  it("finds you through the linked account", () => {
    expect(yourPosition(japan, USER)).toMatchObject({ member: { name: "Alex Chen" }, paid: 112304, share: 75658, balance: 21646 });
  });

  it("is null when you aren't a member", () => {
    expect(yourPosition(japan, "someone-else")).toBeNull();
    expect(groupCard(japan, "someone-else").yourBalance).toBeNull();
  });
});

describe("totalsByCurrency", () => {
  it("adds up what you're owed across the sample groups, in one currency", () => {
    const [usd, ...others] = totalsByCurrency(groups, USER);
    expect(others).toHaveLength(0);
    // Alex +216.46, Riley +2,267.09, Mia +19.50, Olivia 0, Jake +177.79
    expect(usd).toMatchObject({ currency: "USD", owe: 0, owed: 268084, net: 268084 });
    // Jordan; Casey and Drew; Noah; Dev and Omar
    expect(usd.owedByCount).toBe(6);
    expect(usd.oweToCount).toBe(0);
  });

  it("keeps currencies apart instead of converting", () => {
    const euroGroup: Group = { ...asYou(getSampleGroup("grp_office_lunch")!), currency: "EUR" };
    const totals = totalsByCurrency([japan, euroGroup], USER);
    expect(totals.map((t) => t.currency).sort()).toEqual(["EUR", "USD"]);
  });

  it("counts what you owe when your balance is negative", () => {
    const asJordan: Group = {
      ...japan,
      members: japan.members.map((m) => ({ ...m, userId: m.id === "mem_jordan" ? USER : undefined })),
    };
    const [usd] = totalsByCurrency([asJordan], USER);
    expect(usd).toMatchObject({ owe: 21949, owed: 0, net: -21949, oweToCount: 2 });
  });
});

describe("settle-up suggestions", () => {
  it("puts the debts involving you first", () => {
    const [first, ...rest] = groupSuggestions(japan, USER);
    expect(first).toMatchObject({ role: "you-receive", amount: 21646, fromMember: { name: "Jordan Park" } });
    expect(rest.every((s) => s.role === "others")).toBe(true);
  });

  it("marks amounts under one major unit as small", () => {
    expect(isSmallDebt(99, "USD")).toBe(true);
    expect(isSmallDebt(100, "USD")).toBe(false);
    expect(isSmallDebt(99, "JPY")).toBe(true);
    expect(isSmallDebt(100, "JPY")).toBe(false);
  });

  it("collects only your own, non-trivial suggestions across groups", () => {
    const yours = yourSuggestions(groups, USER);
    expect(yours.every((s) => s.role !== "others" && !s.small)).toBe(true);
    expect(yours.map((s) => `${s.fromMember.name}->${s.toMember.name}`)).toContain("Jordan Park->Alex Chen");
    // Sarah's Birthday: Olivia is settled, so nothing from that group.
    expect(yours.some((s) => s.group.id === "grp_birthday")).toBe(false);
  });
});

describe("categoryBreakdown", () => {
  it("adds up to the group's total spent, largest category first", () => {
    const rows = categoryBreakdown([japan]);
    expect(rows.reduce((sum, row) => sum + row.amount, 0)).toBe(summarizeGroup(japan).totalSpent);
    expect(rows.reduce((sum, row) => sum + row.expenseCount, 0)).toBe(japan.expenses.length);
    expect(rows.reduce((sum, row) => sum + row.permille, 0)).toBe(1000);
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].amount).toBeGreaterThanOrEqual(rows[i].amount);
  });

  it("works across groups that share a currency", () => {
    const rows = categoryBreakdown(groups);
    const total = groups.reduce((sum, g) => sum + summarizeGroup(g).totalSpent, 0);
    expect(rows.reduce((sum, row) => sum + row.amount, 0)).toBe(total);
    expect(rows.reduce((sum, row) => sum + row.permille, 0)).toBe(1000);
  });

  it("is empty for a group with no expenses and refuses mixed currencies", () => {
    expect(categoryBreakdown([{ ...japan, expenses: [] }])).toEqual([]);
    expect(() => categoryBreakdown([japan, { ...japan, currency: "EUR" }])).toThrow(/one currency/);
  });
});

describe("activityFeed", () => {
  it("interleaves expenses and settlements, newest first", () => {
    const feed = activityFeed([japan]);
    expect(feed).toHaveLength(japan.expenses.length + japan.settlements.length);
    expect(feed.filter((item) => item.kind === "settlement")).toHaveLength(2);
    for (let i = 1; i < feed.length; i++) expect(Date.parse(feed[i - 1].date)).toBeGreaterThanOrEqual(Date.parse(feed[i].date));
  });

  it("converts each item to the group currency", () => {
    const hotel = activityFeed([japan]).find((item) => item.kind === "expense" && item.expense.currency === "JPY");
    expect(hotel?.amountInGroupCurrency).toBeGreaterThan(0);
  });
});

describe("memberBalances", () => {
  it("lists active members in member order and leaves removed ones out", () => {
    expect(memberBalances(japan).map((row) => row.balance)).toEqual([21646, -21949, -31509, 31812]);
    const removed: Group = {
      ...japan,
      members: japan.members.map((m) => (m.id === "mem_sam" ? { ...m, removedAt: "2024-04-01T00:00:00Z" } : m)),
    };
    expect(memberBalances(removed).map((row) => row.member.id)).not.toContain("mem_sam");
  });
});
