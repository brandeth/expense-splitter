import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("keeps same-site paths with their query", () => {
    expect(safeNextPath("/groups/abc")).toBe("/groups/abc");
    expect(safeNextPath("/groups?tab=balances")).toBe("/groups?tab=balances");
  });

  it("falls back for anything that could leave the site", () => {
    for (const next of ["https://evil.example", "//evil.example", "/\\evil.example", "evil", "", null, undefined, 42]) {
      expect(safeNextPath(next)).toBe("/groups");
    }
  });

  it("uses the given fallback", () => {
    expect(safeNextPath(undefined, "/reset-password")).toBe("/reset-password");
  });
});
