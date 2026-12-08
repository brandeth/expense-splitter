import { describe, expect, it } from "vitest";
import { AVATAR_COLORS, hasErrors, nextAvatarColor, validateGroupDetails, validateMember } from "./group-input";

describe("validateGroupDetails", () => {
  it("accepts a named group in a supported currency", () => {
    expect(validateGroupDetails({ name: " Trip ", description: "", currency: "JPY" })).toEqual({});
  });

  it("explains each problem", () => {
    const errors = validateGroupDetails({ name: "  ", description: "x".repeat(281), currency: "XYZ" });
    expect(errors).toEqual({
      name: "Give the group a name.",
      description: "Keep the description under 280 characters.",
      currency: "Choose one of the listed currencies.",
    });
    expect(hasErrors(errors)).toBe(true);
    expect(validateGroupDetails({ name: "x".repeat(81), description: "", currency: "USD" }).name).toMatch(/80/);
  });
});

describe("validateMember", () => {
  it("allows a name-only member", () => {
    expect(validateMember({ name: "Dev Okafor", email: "" })).toEqual({});
  });

  it("checks the optional email and duplicate names", () => {
    expect(validateMember({ name: "Sam", email: "not-an-email" }).email).toMatch(/email address/);
    expect(validateMember({ name: " alex chen ", email: "" }, ["Alex Chen"]).name).toBe(
      "There's already someone called alex chen in this group.",
    );
    expect(validateMember({ name: "", email: "" }).name).toBe("Enter a name.");
    expect(hasErrors(validateMember({ name: "Ok", email: "ok@example.com" }))).toBe(false);
  });
});

describe("nextAvatarColor", () => {
  it("takes the first unused palette color, ignoring case", () => {
    expect(nextAvatarColor([])).toBe(AVATAR_COLORS[0]);
    expect(nextAvatarColor(["#6366f1", "#F59E0B"])).toBe(AVATAR_COLORS[2]);
  });

  it("cycles once every color is taken", () => {
    expect(nextAvatarColor([...AVATAR_COLORS, AVATAR_COLORS[0]])).toBe(AVATAR_COLORS[13 % AVATAR_COLORS.length]);
  });
});
