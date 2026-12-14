import { describe, expect, it } from "vitest";
import { groupCard } from "@/lib/domain/dashboard";
import { getSampleGroups } from "@/lib/sample-data";
import { PREVIEW_NOW, PREVIEW_USER_ID, previewGroup, previewGroups, previewHref, previewHrefById, previewKey } from "./preview";

describe("read-only preview", () => {
  it("gives every sample group its own key", () => {
    const keys = getSampleGroups().map((group) => previewKey(group));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("finds a group by key and nothing else", () => {
    expect(previewGroup("japan")?.name).toBe("Trip to Japan");
    expect(previewGroup("camping")?.name).toBe("Camping Weekend");
    expect(previewGroup("grp_japan_2024")).toBeUndefined();
    expect(previewGroup("toString")).toBeUndefined();
  });

  it("links by key, and by id for shared components", () => {
    const [japan] = previewGroups();
    expect(previewHref(japan)).toBe("/demo/japan");
    expect(previewHrefById(japan.id)).toBe("/demo/japan");
    expect(previewHrefById("unknown")).toBe("/demo");
  });

  it("makes you the first member of each group, like a guest", () => {
    for (const group of previewGroups()) {
      const yours = group.members.filter((member) => member.userId === PREVIEW_USER_ID);
      expect(yours).toEqual([group.members[0]]);
      expect(groupCard(group, PREVIEW_USER_ID).yourBalance).not.toBeNull();
    }
  });

  it("leaves the sample data itself untouched", () => {
    for (const group of getSampleGroups()) expect(group.members.some((member) => member.userId)).toBe(false);
  });

  it("sets now to the day after the latest activity", () => {
    const dates = previewGroups().flatMap((group) => [
      ...group.expenses.map((expense) => Date.parse(expense.date)),
      ...group.settlements.map((settlement) => Date.parse(settlement.date)),
    ]);
    const latest = Math.max(...dates);
    expect(PREVIEW_NOW).toBeGreaterThan(latest);
    expect(PREVIEW_NOW - latest).toBeLessThan(2 * 24 * 60 * 60 * 1000);
    expect(new Date(PREVIEW_NOW).getUTCHours()).toBe(12);
  });
});
