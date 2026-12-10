import { describe, expect, it } from "vitest";
import { categoryBreakdown } from "./dashboard";
import {
  applyFilter,
  describeFilter,
  describeRange,
  filterChips,
  filterQuery,
  isFiltering,
  monthPresets,
  NO_FILTER,
  parseFilter,
  type ActivityFilter,
} from "./filters";
import type { Expense, Group } from "./types";

function expense(id: string, overrides: Partial<Expense>): Expense {
  return {
    id,
    description: id,
    amount: 1000,
    currency: "USD",
    exchangeRate: 1,
    paidBy: "alex",
    splitType: "equal",
    splits: [
      { memberId: "alex", amount: 500 },
      { memberId: "sam", amount: 500 },
    ],
    date: "2024-03-10T12:00:00Z",
    category: "Food & Drink",
    ...overrides,
  };
}

const group: Group = {
  id: "g",
  name: "Test",
  description: "",
  currency: "USD",
  createdAt: "2024-01-01T00:00:00Z",
  members: [
    { id: "alex", name: "Alex Chen", avatarColor: "#000", userId: "user-alex" },
    { id: "sam", name: "Sam Rivera", avatarColor: "#000" },
    { id: "kai", name: "Kai Lee", avatarColor: "#000" },
  ],
  expenses: [
    expense("ramen", {}),
    expense("taxi", { category: "Transport" }),
    expense("feb-dinner", { date: "2024-02-29T23:30:00Z" }),
    expense("sam-lunch", { paidBy: "sam" }),
    expense("kai-snacks", {
      paidBy: "kai",
      splits: [
        { memberId: "kai", amount: 500 },
        { memberId: "sam", amount: 500 },
      ],
      category: "Coffee",
    }),
    expense("apr-dinner", { date: "2024-04-01T00:00:00Z", amount: 3000, splits: [{ memberId: "alex", amount: 3000 }] }),
  ],
  settlements: [
    { id: "pay-mar", from: "sam", to: "alex", amount: 500, currency: "USD", exchangeRate: 1, date: "2024-03-20T10:00:00Z" },
    { id: "pay-apr", from: "kai", to: "sam", amount: 200, currency: "USD", exchangeRate: 1, date: "2024-04-02T10:00:00Z" },
  ],
  categories: [{ id: "c1", name: "Coffee" }],
};

const march = { from: "2024-03-01", to: "2024-03-31" };
const ids = (g: Group) => ({ expenses: g.expenses.map((e) => e.id), settlements: g.settlements.map((s) => s.id) });

describe("parseFilter", () => {
  it("reads the URL and drops what doesn't fit the group", () => {
    expect(
      parseFilter({ category: "Transport", from: "2024-03-31", to: "2024-03-01", member: "sam", role: "paid" }, group),
    ).toEqual({ category: "Transport", from: "2024-03-01", to: "2024-03-31", member: "sam", role: "paid" });
    expect(parseFilter({ from: "2024-02-30", member: "nobody", role: "boss", category: "" }, group)).toEqual(NO_FILTER);
    expect(parseFilter({ category: ["Coffee", "Transport"] }, group).category).toBe("Coffee");
  });

  it("round-trips through the query string", () => {
    const filter: ActivityFilter = { category: "Food & Drink", ...march, member: "alex", role: "paid" };
    expect(filterQuery(filter)).toBe("?category=Food+%26+Drink&from=2024-03-01&to=2024-03-31&member=alex&role=paid");
    expect(parseFilter(Object.fromEntries(new URLSearchParams(filterQuery(filter))), group)).toEqual(filter);
    expect(filterQuery(NO_FILTER)).toBe("");
    expect(filterQuery({ ...NO_FILTER, role: "paid" })).toBe("");
  });
});

describe("applyFilter", () => {
  it("leaves the group alone with no filter", () => {
    expect(isFiltering(NO_FILTER)).toBe(false);
    expect(applyFilter(group, NO_FILTER)).toBe(group);
  });

  it("combines category, month and payer", () => {
    const filter = { ...NO_FILTER, category: "Food & Drink", ...march, member: "alex", role: "paid" as const };
    expect(ids(applyFilter(group, filter))).toEqual({ expenses: ["ramen"], settlements: [] });
  });

  it("matches who was included, or either side", () => {
    expect(ids(applyFilter(group, { ...NO_FILTER, member: "kai", role: "included" })).expenses).toEqual(["kai-snacks"]);
    expect(ids(applyFilter(group, { ...NO_FILTER, member: "sam", role: "paid" })).expenses).toEqual(["sam-lunch"]);
    expect(ids(applyFilter(group, { ...NO_FILTER, member: "sam" })).expenses).toEqual([
      "ramen",
      "taxi",
      "feb-dinner",
      "sam-lunch",
      "kai-snacks",
    ]);
  });

  it("uses whole UTC days at both ends", () => {
    expect(ids(applyFilter(group, { ...NO_FILTER, ...march }))).toEqual({
      expenses: ["ramen", "taxi", "sam-lunch", "kai-snacks"],
      settlements: ["pay-mar"],
    });
    expect(ids(applyFilter(group, { ...NO_FILTER, to: "2024-02-29" })).expenses).toEqual(["feb-dinner"]);
    expect(ids(applyFilter(group, { ...NO_FILTER, from: "2024-04-01" })).expenses).toEqual(["apr-dinner"]);
  });

  it("hides payments while filtering by category, and keeps a member's own payments", () => {
    expect(ids(applyFilter(group, { ...NO_FILTER, category: "Transport" })).settlements).toEqual([]);
    expect(ids(applyFilter(group, { ...NO_FILTER, member: "kai", role: "paid" })).settlements).toEqual(["pay-apr"]);
  });

  it("feeds the category breakdown, custom categories included", () => {
    const filtered = applyFilter(group, { ...NO_FILTER, ...march });
    expect(categoryBreakdown([filtered]).map((row) => [row.category, row.amount, row.permille])).toEqual([
      ["Food & Drink", 2000, 500],
      ["Coffee", 1000, 250],
      ["Transport", 1000, 250],
    ]);
    const coffee = applyFilter(group, { ...NO_FILTER, category: "Coffee" });
    expect(categoryBreakdown([coffee])).toEqual([{ category: "Coffee", amount: 1000, expenseCount: 1, permille: 1000 }]);
  });
});

describe("describing filters", () => {
  it("names a whole month, partial ranges and open ends", () => {
    expect(describeRange("2024-02-01", "2024-02-29")).toBe("February 2024");
    expect(describeRange("2024-03-01", "2024-03-15")).toBe("Mar 1, 2024 – Mar 15, 2024");
    expect(describeRange("2024-03-05", "2024-03-05")).toBe("Mar 5, 2024");
    expect(describeRange("2024-03-05", null)).toBe("From Mar 5, 2024");
    expect(describeRange(null, "2024-03-05")).toBe("Until Mar 5, 2024");
    expect(describeRange(null, null)).toBeNull();
  });

  it("reads like the spec's example, from your point of view", () => {
    const filter = { category: "Food & Drink", ...march, member: "alex", role: "paid" as const };
    expect(describeFilter(group, filter)).toEqual(["Food & Drink", "March 2024", "paid by Alex Chen"]);
    expect(describeFilter(group, filter, "user-alex")).toEqual(["Food & Drink", "March 2024", "paid by you"]);
    expect(describeFilter(group, { ...NO_FILTER, member: "sam", role: "included" })).toEqual(["including Sam Rivera"]);
    expect(describeFilter(group, { ...NO_FILTER, member: "sam" })).toEqual(["paid by or including Sam Rivera"]);
    expect(filterChips(group, { ...NO_FILTER, category: "Coffee", to: "2024-03-05" })).toEqual([
      { key: "category", label: "Coffee" },
      { key: "date", label: "Until Mar 5, 2024" },
    ]);
  });

  it("offers each month with activity, newest first", () => {
    expect(monthPresets(group)).toEqual([
      { label: "April 2024", from: "2024-04-01", to: "2024-04-30" },
      { label: "March 2024", ...march },
      { label: "February 2024", from: "2024-02-01", to: "2024-02-29" },
    ]);
  });
});
