import { describe, expect, it } from "vitest";
import { getSampleGroups } from "@/lib/sample-data";
import { computeSplit, describeEqualSplit, inMemberOrder, type SplitEntry } from "./splits";
import type { Expense } from "./types";

const people = (...ids: string[]): SplitEntry[] => ids.map((memberId) => ({ memberId }));
const amounts = (result: ReturnType<typeof computeSplit>) => (result.ok ? result.splits.map((s) => s.amount) : result);

describe("equal splits", () => {
  it("splits $100 three ways with the leftover cent to the first member", () => {
    expect(amounts(computeSplit({ type: "equal", total: 10000, currency: "USD", entries: people("a", "b", "c") }))).toEqual(
      [3334, 3333, 3333],
    );
  });

  it("handles the sample data's remainder cases", () => {
    const equal = (total: number, currency: string, n: number) =>
      amounts(computeSplit({ type: "equal", total, currency, entries: people(...Array.from({ length: n }, (_, i) => `m${i}`)) }));
    expect(equal(2450, "USD", 4)).toEqual([613, 613, 612, 612]); // Office Lunch exp_202
    expect(equal(14237, "USD", 3)).toEqual([4746, 4746, 4745]); // Apartment 4B exp_102
    expect(equal(3499, "USD", 5)).toEqual([700, 700, 700, 700, 699]); // Camping exp_405
    expect(equal(4850, "JPY", 4)).toEqual([1213, 1213, 1212, 1212]); // Japan exp_006, no decimals
  });

  it("splits only among the selected members (exclusions)", () => {
    const result = computeSplit({ type: "equal", total: 240000 / 100, currency: "JPY", entries: people("a", "b", "c") });
    expect(amounts(result)).toEqual([800, 800, 800]);
  });

  it("needs at least one participant", () => {
    const result = computeSplit({ type: "equal", total: 1000, currency: "USD", entries: [] });
    expect(result).toMatchObject({ ok: false, error: { code: "no-participants" } });
  });

  it("describes the split for the form", () => {
    expect(describeEqualSplit(6000, "USD", 3)).toBe("$60.00 split 3 ways = $20.00 each");
    expect(describeEqualSplit(10000, "USD", 3)).toBe("$100.00 split 3 ways = $33.34 or $33.33 each");
  });
});

describe("exact splits", () => {
  it("accepts amounts that add up, including a $0 share", () => {
    const result = computeSplit({
      type: "exact",
      total: 6540,
      currency: "USD",
      entries: [
        { memberId: "jake", value: 0 },
        { memberId: "lily", value: 1635 },
        { memberId: "omar", value: 1635 },
        { memberId: "rachel", value: 1635 },
        { memberId: "dev", value: 1635 },
      ],
    });
    expect(amounts(result)).toEqual([0, 1635, 1635, 1635, 1635]);
  });

  it("explains how much is left to assign", () => {
    const result = computeSplit({
      type: "exact",
      total: 6000,
      currency: "USD",
      entries: [
        { memberId: "a", value: 1500 },
        { memberId: "b", value: 2500 },
        { memberId: "c", value: 1500 },
      ],
    });
    expect(result).toEqual({
      ok: false,
      error: {
        code: "exact-mismatch",
        message: "The amounts must add up to $60.00. Currently: $55.00 ($5.00 left to assign).",
        remaining: 500,
      },
    });
  });

  it("explains how much is over", () => {
    const result = computeSplit({
      type: "exact",
      total: 6000,
      currency: "USD",
      entries: [
        { memberId: "a", value: 4000 },
        { memberId: "b", value: 2500 },
      ],
    });
    expect(result).toMatchObject({
      ok: false,
      error: { message: "The amounts must add up to $60.00. Currently: $65.00 ($5.00 too much).", remaining: -500 },
    });
  });

  it("rejects missing or negative amounts", () => {
    const result = computeSplit({
      type: "exact",
      total: 1000,
      currency: "USD",
      entries: [{ memberId: "a", value: -100 }, { memberId: "b" }],
    });
    expect(result).toMatchObject({ ok: false, error: { code: "invalid-value" } });
  });
});

describe("percentage splits", () => {
  it("splits 30/20/30/20 (Office Lunch sushi, exp_207)", () => {
    const result = computeSplit({
      type: "percentage",
      total: 8920,
      currency: "USD",
      entries: [
        { memberId: "mia", value: 30 },
        { memberId: "noah", value: 20 },
        { memberId: "priya", value: 30 },
        { memberId: "ethan", value: 20 },
      ],
    });
    expect(result).toEqual({
      ok: true,
      splits: [
        { memberId: "mia", amount: 2676, percentage: 30 },
        { memberId: "noah", amount: 1784, percentage: 20 },
        { memberId: "priya", amount: 2676, percentage: 30 },
        { memberId: "ethan", amount: 1784, percentage: 20 },
      ],
    });
  });

  it("accepts decimal percentages that add up to 100", () => {
    const result = computeSplit({
      type: "percentage",
      total: 10000,
      currency: "USD",
      entries: [
        { memberId: "a", value: 33.34 },
        { memberId: "b", value: 33.33 },
        { memberId: "c", value: 33.33 },
      ],
    });
    expect(amounts(result)).toEqual([3334, 3333, 3333]);
  });

  it("explains when percentages don't add up to 100%", () => {
    const result = computeSplit({
      type: "percentage",
      total: 10000,
      currency: "USD",
      entries: [
        { memberId: "a", value: 50 },
        { memberId: "b", value: 45 },
      ],
    });
    expect(result).toEqual({
      ok: false,
      error: { code: "percentage-mismatch", message: "Percentages must add up to 100%. Currently: 95%.", remaining: 5 },
    });
  });
});

describe("shares splits", () => {
  it("splits 2:2:1:1 (Japan izakaya, exp_012)", () => {
    const result = computeSplit({
      type: "shares",
      total: 42600,
      currency: "JPY",
      entries: [
        { memberId: "alex", value: 2 },
        { memberId: "jordan", value: 2 },
        { memberId: "sam", value: 1 },
        { memberId: "taylor", value: 1 },
      ],
    });
    expect(amounts(result)).toEqual([14200, 14200, 7100, 7100]);
  });

  it("gives leftover cents to the largest remainder", () => {
    // $10.00 by 1:2 -> $3.33 and $6.67.
    const result = computeSplit({
      type: "shares",
      total: 1000,
      currency: "USD",
      entries: [
        { memberId: "a", value: 1 },
        { memberId: "b", value: 2 },
      ],
    });
    expect(amounts(result)).toEqual([333, 667]);
  });

  it("needs at least one share", () => {
    const result = computeSplit({
      type: "shares",
      total: 1000,
      currency: "USD",
      entries: [
        { memberId: "a", value: 0 },
        { memberId: "b", value: 0 },
      ],
    });
    expect(result).toEqual({ ok: false, error: { code: "no-participants", message: "Give at least one person a share." } });
  });
});

describe("shared validation", () => {
  it("rejects a zero or missing total", () => {
    const result = computeSplit({ type: "equal", total: 0, currency: "USD", entries: people("a") });
    expect(result).toEqual({
      ok: false,
      error: { code: "invalid-total", message: "Please enter a valid amount greater than zero." },
    });
  });

  it("rejects the same member twice", () => {
    const result = computeSplit({ type: "equal", total: 1000, currency: "USD", entries: people("a", "a") });
    expect(result).toMatchObject({ ok: false, error: { code: "duplicate-member" } });
  });

  it("orders entries by member order", () => {
    expect(inMemberOrder(people("c", "a", "b"), ["a", "b", "c"]).map((e) => e.memberId)).toEqual(["a", "b", "c"]);
  });
});

describe("sample data", () => {
  const entryValue = (expense: Expense, split: Expense["splits"][number]) =>
    expense.splitType === "exact"
      ? split.amount
      : expense.splitType === "percentage"
        ? split.percentage
        : expense.splitType === "shares"
          ? split.shares
          : undefined;

  it("reproduces every split of all 43 sample expenses", () => {
    let checked = 0;
    for (const group of getSampleGroups()) {
      const memberIds = group.members.map((m) => m.id);
      for (const expense of group.expenses) {
        const entries = inMemberOrder(
          expense.splits.map((split) => ({ memberId: split.memberId, value: entryValue(expense, split) })),
          memberIds,
        );
        const result = computeSplit({ type: expense.splitType, total: expense.amount, currency: expense.currency, entries });
        expect(result, `${group.id} ${expense.id}`).toEqual({ ok: true, splits: inMemberOrder(expense.splits, memberIds) });
        checked++;
      }
    }
    expect(checked).toBe(43);
  });
});
