import { describe, expect, it } from "vitest";
import { getSampleGroups } from "@/lib/sample-data";
import { categoryOptions, lastUsedCategory, PREDEFINED_CATEGORIES } from "./categories";
import {
  editExpenseValues,
  expenseChanged,
  expenseMembers,
  newExpenseValues,
  parseExpenseForm,
  parseSplitValue,
  prefillValues,
  previewSplit,
  spentAtFor,
  sumSplitValues,
  type ExpenseContext,
  type ExpenseFormValues,
  utcToday,
} from "./expense-input";
import type { Group } from "./types";

const group: Group = {
  id: "g",
  name: "Flat",
  description: "",
  currency: "USD",
  createdAt: "2024-01-01T00:00:00Z",
  members: [
    { id: "a", name: "Ana", avatarColor: "#6366F1", userId: "user-a" },
    { id: "b", name: "Ben", avatarColor: "#F59E0B" },
    { id: "c", name: "Cy", avatarColor: "#EC4899", removedAt: "2024-02-01T00:00:00Z" },
    { id: "d", name: "Dee", avatarColor: "#14B8A6" },
  ],
  expenses: [
    {
      id: "e1",
      description: "Old pizza",
      amount: 3000,
      currency: "USD",
      exchangeRate: 1,
      paidBy: "c",
      splitType: "equal",
      splits: [
        { memberId: "a", amount: 1500 },
        { memberId: "c", amount: 1500 },
      ],
      date: "2024-01-10T12:00:00Z",
      category: "Food & Drink",
    },
    {
      id: "e2",
      description: "Lamp",
      amount: 4000,
      currency: "USD",
      exchangeRate: 1,
      paidBy: "a",
      splitType: "equal",
      splits: [
        { memberId: "a", amount: 2000 },
        { memberId: "b", amount: 2000 },
      ],
      date: "2024-03-01T12:00:00Z",
      category: "Furniture",
    },
  ],
  settlements: [],
};

const context: ExpenseContext = { groupCurrency: "USD", memberIds: ["a", "b", "d"], today: "2024-03-15" };

function form(overrides: Partial<ExpenseFormValues> = {}): ExpenseFormValues {
  return {
    amount: "24.50",
    currency: "USD",
    description: "Dinner",
    date: "2024-03-15",
    category: "Food & Drink",
    notes: "",
    paidBy: "a",
    splitType: "equal",
    members: ["a", "b", "d"],
    values: {},
    exchangeRate: "",
    exchangeRateOverridden: false,
    ...overrides,
  };
}

describe("defaults", () => {
  it("starts a new expense paid by you, split equally between the active members", () => {
    expect(newExpenseValues(group, "user-a", "2024-03-15")).toMatchObject({
      amount: "",
      currency: "USD",
      date: "2024-03-15",
      category: "Furniture",
      paidBy: "a",
      splitType: "equal",
      members: ["a", "b", "d"],
    });
  });

  it("falls back to the first member and Other when there's nothing to go on", () => {
    const empty = { ...group, expenses: [] };
    expect(newExpenseValues(empty, "someone-else", "2024-03-15")).toMatchObject({ paidBy: "a", category: "Other" });
  });

  it("keeps a removed member who is already in the expense being edited", () => {
    expect(expenseMembers(group).map((m) => m.id)).toEqual(["a", "b", "d"]);
    expect(expenseMembers(group, group.expenses[0]).map((m) => m.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("prefills values that already add up when the split type changes", () => {
    expect(prefillValues("percentage", null, "USD", ["a", "b", "d"])).toEqual({ a: "33.34", b: "33.33", d: "33.33" });
    expect(prefillValues("exact", 2450, "USD", ["a", "b", "d"])).toEqual({ a: "8.17", b: "8.17", d: "8.16" });
    expect(prefillValues("exact", 4850, "JPY", ["a", "b"])).toEqual({ a: "2425", b: "2425" });
    expect(prefillValues("exact", null, "USD", ["a"])).toEqual({ a: "" });
    expect(prefillValues("shares", 100, "USD", ["a", "b"])).toEqual({ a: "1", b: "1" });
  });
});

describe("expenseChanged", () => {
  const start = form({ splitType: "shares", values: { a: "1", b: "1", d: "1" } });

  it("is false for the form as it opened, whatever order people were picked in", () => {
    expect(expenseChanged(start, form({ splitType: "shares", values: { a: "1", b: "1", d: "1" } }))).toBe(false);
    expect(expenseChanged(start, { ...start, members: ["d", "a", "b"] })).toBe(false);
  });

  it("notices a field, a person or a value", () => {
    expect(expenseChanged(start, { ...start, amount: "24.5" })).toBe(true);
    expect(expenseChanged(start, { ...start, notes: "Tip included" })).toBe(true);
    expect(expenseChanged(start, { ...start, paidBy: "b" })).toBe(true);
    expect(expenseChanged(start, { ...start, members: ["a", "b"] })).toBe(true);
    expect(expenseChanged(start, { ...start, members: [] })).toBe(true);
    expect(expenseChanged(start, { ...start, values: { a: "2", b: "1", d: "1" } })).toBe(true);
  });

  it("ignores values an equal split doesn't use", () => {
    expect(expenseChanged(form(), form({ values: { a: "10" } }))).toBe(false);
  });
});

describe("parseSplitValue", () => {
  it("treats a blank or zero value as zero", () => {
    expect(parseSplitValue("exact", " ", "USD")).toEqual({ ok: true, value: 0 });
    expect(parseSplitValue("exact", "0.00", "USD")).toEqual({ ok: true, value: 0 });
    expect(parseSplitValue("shares", "", "USD")).toEqual({ ok: true, value: 0 });
  });

  it("reads amounts in minor units of the expense currency", () => {
    expect(parseSplitValue("exact", "1,212.50", "USD")).toEqual({ ok: true, value: 121250 });
    expect(parseSplitValue("exact", "1212", "JPY")).toEqual({ ok: true, value: 1212 });
    expect(parseSplitValue("exact", "12.5", "JPY")).toEqual({ ok: false, message: "JPY amounts can't have decimals." });
    expect(parseSplitValue("exact", "abc", "USD")).toEqual({ ok: false, message: "Enter an amount, like 12.50." });
  });

  it("checks percentages and shares", () => {
    expect(parseSplitValue("percentage", "33.3333", "USD")).toEqual({ ok: true, value: 33.3333 });
    expect(parseSplitValue("percentage", "101", "USD")).toMatchObject({ ok: false, message: /more than 100/ });
    expect(parseSplitValue("percentage", "1.23456", "USD")).toMatchObject({ ok: false, message: /4 decimal/ });
    expect(parseSplitValue("shares", "-1", "USD")).toMatchObject({ ok: false, message: /shares, like 2/ });
    expect(parseSplitValue("shares", "2.5", "USD")).toEqual({ ok: true, value: 2.5 });
  });
});

describe("previewSplit", () => {
  it("splits equally with leftover cents to the first members", () => {
    expect(previewSplit("equal", 2450, "USD", ["a", "b", "c", "d"], {})).toEqual({
      ok: true,
      splits: [
        { memberId: "a", amount: 613 },
        { memberId: "b", amount: 613 },
        { memberId: "c", amount: 612 },
        { memberId: "d", amount: 612 },
      ],
    });
    const yen = previewSplit("equal", 4850, "JPY", ["a", "b", "c", "d"], {});
    expect(yen.ok && yen.splits.map((s) => s.amount)).toEqual([1213, 1213, 1212, 1212]);
  });

  it("asks for an amount or people before it can preview", () => {
    expect(previewSplit("equal", null, "USD", ["a"], {})).toMatchObject({ ok: false, code: "no-amount" });
    expect(previewSplit("equal", 100, "USD", [], {})).toMatchObject({ ok: false, code: "no-members" });
  });

  it("says how far exact amounts and percentages are off", () => {
    expect(previewSplit("exact", 5000, "USD", ["a", "b"], { a: "20" })).toEqual({
      ok: false,
      code: "mismatch",
      message: "The amounts must add up to $50.00. Currently: $20.00 ($30.00 left to assign).",
    });
    expect(previewSplit("percentage", 5000, "USD", ["a", "b"], { a: "50", b: "45" })).toMatchObject({
      code: "mismatch",
      message: "Percentages must add up to 100%. Currently: 95%.",
    });
  });

  it("points at the values that can't be read", () => {
    expect(previewSplit("shares", 5000, "USD", ["a", "b"], { a: "two", b: "1" })).toEqual({
      ok: false,
      code: "invalid-values",
      message: "Check the highlighted values.",
      valueErrors: { a: "Enter a number of shares, like 2." },
    });
  });

  it("allows a zero share for one person", () => {
    const result = previewSplit("exact", 5000, "USD", ["a", "b"], { a: "50", b: "" });
    expect(result.ok && result.splits).toEqual([
      { memberId: "a", amount: 5000 },
      { memberId: "b", amount: 0 },
    ]);
  });
});

describe("parseExpenseForm", () => {
  it("returns the expense ready to save", () => {
    expect(parseExpenseForm(form({ description: "  Dinner  ", notes: "  " }), context)).toEqual({
      ok: true,
      expense: {
        description: "Dinner",
        amount: 2450,
        currency: "USD",
        exchangeRate: 1,
        exchangeRateOverridden: false,
        paidBy: "a",
        splitType: "equal",
        splits: [
          { memberId: "a", amount: 817 },
          { memberId: "b", amount: 817 },
          { memberId: "d", amount: 816 },
        ],
        date: "2024-03-15",
        category: "Food & Drink",
        notes: null,
      },
    });
  });

  it("puts the split in member order, whatever order the form sent", () => {
    const result = parseExpenseForm(form({ members: ["d", "a"] }), context);
    expect(result.ok && result.expense.splits.map((s) => s.memberId)).toEqual(["a", "d"]);
  });

  it("explains every problem at once", () => {
    const result = parseExpenseForm(
      form({ amount: "", description: " ", date: "2024-02-30", category: "", paidBy: "zz", members: [] }),
      context,
    );
    expect(result).toEqual({
      ok: false,
      errors: {
        amount: "Enter how much it cost.",
        description: "Say what it was for, like “Dinner at Ichiran”.",
        date: "Enter a date, like 2024-03-15.",
        category: "Choose a category.",
        paidBy: "Choose who paid.",
        split: "Choose at least one person to split with.",
      },
    });
  });

  it("allows tomorrow (time zones) but not later", () => {
    expect(parseExpenseForm(form({ date: "2024-03-16" }), context).ok).toBe(true);
    expect(parseExpenseForm(form({ date: "2024-03-17" }), context)).toEqual({
      ok: false,
      errors: { date: "The date can't be in the future." },
    });
  });

  it("needs a rate for a foreign currency and keeps whether it was typed", () => {
    expect(parseExpenseForm(form({ currency: "JPY", amount: "4850" }), context)).toEqual({
      ok: false,
      errors: { exchangeRate: "Enter the exchange rate." },
    });
    const result = parseExpenseForm(
      form({ currency: "JPY", amount: "4850", exchangeRate: "0.0067", exchangeRateOverridden: true }),
      context,
    );
    expect(result.ok && result.expense).toMatchObject({ amount: 4850, exchangeRate: 0.0067, exchangeRateOverridden: true });
  });

  it("ignores a stale rate when the expense is in the group currency", () => {
    const result = parseExpenseForm(form({ exchangeRate: "oops", exchangeRateOverridden: true }), context);
    expect(result.ok && result.expense).toMatchObject({ exchangeRate: 1, exchangeRateOverridden: false });
  });

  it("rejects people who aren't in the group any more", () => {
    expect(parseExpenseForm(form({ members: ["a", "c"] }), context)).toMatchObject({
      ok: false,
      errors: { split: /no longer in the group/ },
    });
  });

  it("reports split value errors per person", () => {
    expect(parseExpenseForm(form({ splitType: "percentage", values: { a: "60", b: "x", d: "40" } }), context)).toEqual({
      ok: false,
      errors: { split: "Check the highlighted values.", values: { b: "Enter a percentage, like 25." } },
    });
  });

  it("reproduces every sample expense through the edit form", () => {
    let checked = 0;
    for (const sample of getSampleGroups()) {
      for (const expense of sample.expenses) {
        const sampleContext: ExpenseContext = {
          groupCurrency: sample.currency,
          memberIds: expenseMembers(sample, expense).map((member) => member.id),
          today: "2030-01-01",
        };
        const result = parseExpenseForm(editExpenseValues(expense), sampleContext);
        expect(result.ok, expense.description).toBe(true);
        if (!result.ok) continue;
        expect(result.expense.amount).toBe(expense.amount);
        expect(result.expense.exchangeRate).toBe(expense.exchangeRate);
        expect(result.expense.splits.map((s) => [s.memberId, s.amount])).toEqual(
          expense.splits.map((s) => [s.memberId, s.amount]),
        );
        checked++;
      }
    }
    expect(checked).toBe(43);
  });
});

describe("spentAtFor", () => {
  const now = Date.parse("2024-03-15T09:30:00Z");

  it("keeps the saved time when the day doesn't change", () => {
    expect(spentAtFor("2024-03-10", now, "2024-03-10T19:45:00Z")).toBe("2024-03-10T19:45:00Z");
  });

  it("uses the current time for today and noon UTC for other days", () => {
    expect(spentAtFor("2024-03-15", now)).toBe("2024-03-15T09:30:00.000Z");
    expect(spentAtFor("2024-03-12", now, "2024-03-10T19:45:00Z")).toBe("2024-03-12T12:00:00.000Z");
    expect(utcToday(now)).toBe("2024-03-15");
  });
});

describe("categories", () => {
  it("offers the predefined list, then custom categories already in use", () => {
    expect(categoryOptions(group)).toEqual([...PREDEFINED_CATEGORIES, "Furniture"]);
    expect(categoryOptions(group, "Pets").at(-1)).toBe("Pets");
    expect(lastUsedCategory(group)).toBe("Furniture");
    expect(lastUsedCategory({ ...group, expenses: [] })).toBeNull();
  });
});

describe("sumSplitValues", () => {
  const ids = ["a", "b", "c"];

  it("adds exact amounts in minor units, blanks counting as zero", () => {
    expect(sumSplitValues("exact", { a: "12.50", b: "7.5" }, ids, "USD")).toBe(2000);
    expect(sumSplitValues("exact", { a: "1,200", b: "300" }, ids, "JPY")).toBe(1500);
  });

  it("adds percentages without floating-point noise", () => {
    expect(sumSplitValues("percentage", { a: "33.33", b: "33.33", c: "33.33" }, ids, "USD")).toBe(99.99);
    expect(sumSplitValues("percentage", { a: "0.1", b: "0.2" }, ids, "USD")).toBe(0.3);
  });

  it("adds shares, counting only the people in the split", () => {
    expect(sumSplitValues("shares", { a: "2", b: "1", c: "1", gone: "5" }, ids, "USD")).toBe(4);
  });

  it("is null while any value can't be read", () => {
    expect(sumSplitValues("percentage", { a: "40", b: "abc" }, ids, "USD")).toBeNull();
    expect(sumSplitValues("exact", { a: "1.234" }, ids, "USD")).toBeNull();
  });
});
