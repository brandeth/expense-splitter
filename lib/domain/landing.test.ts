import { describe, expect, it } from "vitest";
import { getSampleGroups } from "@/lib/sample-data";
import { SPLIT_EXAMPLE, landingPreview } from "./landing";

describe("landingPreview", () => {
  const preview = landingPreview(getSampleGroups()[0]);

  it("plays the first member, with the balances the app shows", () => {
    expect(preview.group.name).toBe("Trip to Japan");
    expect(preview.you.name).toBe("Alex Chen");
    expect(preview.yourBalance).toBe(21_646);
    expect(preview.balances.reduce((sum, row) => sum + row.balance, 0)).toBe(0);
  });

  it("lists the newest expenses with their converted amounts", () => {
    expect(preview.recent.map((row) => [row.expense.description, row.converted, row.payer.name])).toEqual([
      ["Convenience store runs (accumulated)", 5_588, "Sam Rivera"],
      ["Osaka Castle entry", 1_608, "Jordan Park"],
      ["Izakaya dinner in Dotonbori", 28_542, "Alex Chen"],
    ]);
    expect(preview.foreign?.expense.amount).toBe(8_340);
    expect(preview.foreign?.converted).toBe(5_588);
  });

  it("nets six pairwise debts down to three payments, yours first", () => {
    expect(preview.directDebtCount).toBe(6);
    expect(preview.suggestions).toEqual([
      { from: "mem_jordan", to: "mem_alex", amount: 21_646 },
      { from: "mem_sam", to: "mem_taylor", amount: 31_509 },
      { from: "mem_jordan", to: "mem_taylor", amount: 303 },
    ]);
  });

  it("breaks spending down by category, largest first", () => {
    expect(preview.categories[0]).toMatchObject({ category: "Accommodation", amount: 136_680, permille: 497 });
    expect(preview.categories.reduce((sum, row) => sum + row.permille, 0)).toBe(1000);
    expect(preview.totalSpent).toBe(preview.categories.reduce((sum, row) => sum + row.amount, 0));
  });
});

it("splits the example $100.00 three ways with the extra cent first", () => {
  expect(SPLIT_EXAMPLE.shares).toEqual([3_334, 3_333, 3_333]);
});
