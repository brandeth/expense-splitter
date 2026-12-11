import { describe, expect, it } from "vitest";
import { currencySymbol, formatMoney, formatMoneySpoken } from "./format";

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

  it("formats all 11 supported currencies without throwing", () => {
    for (const code of ["USD", "EUR", "GBP", "CAD", "AUD", "CHF", "CNY", "INR", "MXN", "PHP"]) {
      expect(formatMoney(100000, code)).toMatch(/1,000\.00/);
    }
    expect(formatMoney(100000, "JPY")).toBe("¥100,000");
  });

  it("formats the Philippine peso with its own symbol", () => {
    expect(formatMoney(123450, "PHP")).toBe("₱1,234.50");
    expect(formatMoneySpoken(123450, "PHP")).toBe("1,234.50 Philippine pesos");
    expect(currencySymbol("PHP")).toBe("₱");
  });
});

describe("formatMoneySpoken", () => {
  it("spells out the currency so screen readers announce it naturally", () => {
    expect(formatMoneySpoken(4260000, "JPY")).toBe("4,260,000 Japanese yen");
    expect(formatMoneySpoken(28542, "USD")).toBe("285.42 US dollars");
    expect(formatMoneySpoken(21646, "USD", { signDisplay: "exceptZero" })).toBe("+216.46 US dollars");
  });

  it("tells yen and yuan apart, which the symbol alone doesn't", () => {
    expect(formatMoneySpoken(1000, "JPY")).not.toBe(formatMoneySpoken(100000, "CNY"));
    expect(formatMoneySpoken(100000, "CNY")).toBe("1,000.00 Chinese yuan");
  });
});

describe("currencySymbol", () => {
  it.each([
    ["USD", "$"],
    ["CAD", "$"],
    ["JPY", "¥"],
    ["EUR", "€"],
    ["GBP", "£"],
    ["INR", "₹"],
    ["CHF", "CHF"],
  ])("%s -> %s", (code, symbol) => {
    expect(currencySymbol(code)).toBe(symbol);
  });

  it("falls back to the code for something Intl doesn't know", () => {
    expect(currencySymbol("NOPE")).toBe("NOPE");
  });
});
