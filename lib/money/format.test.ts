import { describe, expect, it } from "vitest";
import { formatMoney } from "./format";

describe("formatMoney", () => {
  it("formats with symbol, grouping and the right decimals", () => {
    expect(formatMoney(123456, "USD")).toBe("$1,234.56");
    expect(formatMoney(123456, "JPY")).toBe("¥123,456");
    expect(formatMoney(123456, "EUR")).toBe("€1,234.56");
    expect(formatMoney(5, "USD")).toBe("$0.05");
  });

  it("shows an explicit sign for balances", () => {
    expect(formatMoney(21647, "USD", { signDisplay: "exceptZero" })).toBe("+$216.47");
    expect(formatMoney(-4500, "USD", { signDisplay: "exceptZero" })).toBe("-$45.00");
    expect(formatMoney(0, "USD", { signDisplay: "exceptZero" })).toBe("$0.00");
  });

  it("formats all 10 supported currencies without throwing", () => {
    for (const code of ["USD", "EUR", "GBP", "CAD", "AUD", "CHF", "CNY", "INR", "MXN"]) {
      expect(formatMoney(100000, code)).toMatch(/1,000\.00/);
    }
    expect(formatMoney(100000, "JPY")).toBe("¥100,000");
  });
});
