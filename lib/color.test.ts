import { describe, expect, it } from "vitest";
import { contrastRatio, luminance, readableTextColor } from "./color";
import { AVATAR_COLORS } from "./domain/group-input";
import { getSampleGroups } from "./sample-data";

describe("contrastRatio", () => {
  it("is 21 for black on white and 1 for a color on itself", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#6366F1", "#6366f1")).toBe(1);
  });

  it("doesn't depend on the order", () => {
    expect(contrastRatio("#ffffff", "#6366F1")).toBe(contrastRatio("#6366F1", "#ffffff"));
  });
});

describe("luminance", () => {
  it("rejects anything that isn't #rrggbb", () => {
    expect(luminance("red")).toBeNull();
    expect(luminance("#fff")).toBeNull();
  });
});

describe("readableTextColor", () => {
  it("uses black on indigo, where neither ink nor white reaches 4.5:1", () => {
    expect(readableTextColor("#6366F1")).toBe("#000000");
  });

  it("keeps ink on light colors and white on dark ones", () => {
    expect(readableTextColor("#F59E0B")).toBe("#0a0d13");
    expect(readableTextColor("#64748B")).toBe("#ffffff");
  });

  it("falls back to ink for an unknown color", () => {
    expect(readableTextColor("tomato")).toBe("#0a0d13");
  });

  const colors = new Set<string>([
    ...AVATAR_COLORS,
    ...getSampleGroups().flatMap((group) => group.members.map((member) => member.avatarColor)),
    "#64748B", // former members
  ]);

  it.each([...colors])("gives initials at least 4.5:1 on %s", (color) => {
    expect(contrastRatio(color, readableTextColor(color))).toBeGreaterThanOrEqual(4.5);
  });
});
