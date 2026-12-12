import { describe, expect, it } from "vitest";
import { limitMessage } from "./limits";

describe("limitMessage", () => {
  it("passes on the database's own wording when a limit is reached", () => {
    const message = "The guest demo holds up to 200 expenses. Create an account for more room.";
    expect(limitMessage({ code: "XL001", message })).toBe(message);
  });

  it("never shows any other database error", () => {
    expect(limitMessage({ code: "23514", message: 'violates check constraint "expenses_amount_check"' })).toBeNull();
    expect(limitMessage({ message: "fetch failed" })).toBeNull();
  });
});
