import { describe, expect, it } from "vitest";
import { getSampleGroups } from "@/lib/sample-data";
import { DEMO_GROUPS, demoGroupHref, demoGroupName } from "./demo-groups";

describe("demo groups", () => {
  it("names only sample groups that exist", () => {
    const names = getSampleGroups().map((group) => group.name);
    for (const name of Object.values(DEMO_GROUPS)) expect(names).toContain(name);
  });

  it("accepts only its own keys", () => {
    expect(demoGroupName("japan")).toBe("Trip to Japan");
    expect(demoGroupName("lunch")).toBe("Office Lunch Crew");
    expect(demoGroupName("toString")).toBeUndefined();
    expect(demoGroupName("Trip to Japan")).toBeUndefined();
    expect(demoGroupName(undefined)).toBeUndefined();
    expect(demoGroupName(42)).toBeUndefined();
  });

  it("links to the guest page with the key", () => {
    expect(demoGroupHref("apartment")).toBe("/guest?group=apartment");
  });
});
