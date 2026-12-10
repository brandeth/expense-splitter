import { describe, expect, it } from "vitest";
import { categoryOptions, groupCategories, PREDEFINED_CATEGORIES, resolveCategory, validateCategoryName } from "./categories";
import type { Group } from "./types";

const group: Group = {
  id: "g",
  name: "Test",
  description: "",
  currency: "USD",
  createdAt: "2024-01-01T00:00:00Z",
  members: [{ id: "a", name: "Alex", avatarColor: "#000" }],
  expenses: [
    {
      id: "e",
      description: "Vet",
      amount: 100,
      currency: "USD",
      exchangeRate: 1,
      paidBy: "a",
      splitType: "equal",
      splits: [{ memberId: "a", amount: 100 }],
      date: "2024-03-01T00:00:00Z",
      category: "Pets",
    },
  ],
  settlements: [],
  categories: [
    { id: "2", name: "Gifts" },
    { id: "1", name: "Coffee" },
  ],
};

describe("custom categories", () => {
  it("lists predefined, then custom A-Z, then any other category in use", () => {
    expect(groupCategories(group)).toEqual([...PREDEFINED_CATEGORIES, "Coffee", "Gifts", "Pets"]);
    expect(categoryOptions(group, "Old name").at(-1)).toBe("Old name");
  });

  it("matches typed names to existing ones regardless of case", () => {
    expect(resolveCategory(group, "  food &  drink ")).toEqual({ name: "Food & Drink", isNew: false });
    expect(resolveCategory(group, "coffee")).toEqual({ name: "Coffee", isNew: false });
    expect(resolveCategory(group, "Books")).toEqual({ name: "Books", isNew: true });
    // Used by an expense but never saved as a custom category: saved now.
    expect(resolveCategory(group, "pets")).toEqual({ name: "Pets", isNew: true });
  });

  it("checks names when adding or renaming", () => {
    expect(validateCategoryName(group, "  Board   games ")).toEqual({ ok: true, name: "Board games" });
    expect(validateCategoryName(group, "")).toEqual({ ok: false, message: "Enter a name for the category." });
    expect(validateCategoryName(group, "transport")).toEqual({
      ok: false,
      message: "There's already a category called Transport.",
    });
    expect(validateCategoryName(group, "x".repeat(41))).toMatchObject({ ok: false });
    // Renaming Coffee to COFFEE only changes its case.
    expect(validateCategoryName(group, "COFFEE", "Coffee")).toEqual({ ok: true, name: "COFFEE" });
  });
});
