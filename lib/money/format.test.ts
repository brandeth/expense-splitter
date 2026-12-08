import { describe, expect, it } from "vitest";
import { currencyDigits, formatMoney, toMajor } from "./format";

describe("currencyDigits", () => {
  it("knows currencies without minor units", () => {
    expect(currencyDigits("USD")).toBe(2);
    expect(currencyDigits("EUR")).toBe(2);
    expect(currencyDigits("JPY")).toBe(0);
  });
});

describe("toMajor", () => {
  it("scales by the currency's digits", () => {
    expect(toMajor(4500, "USD")).toBe(45);
    expect(toMajor(4850, "JPY")).toBe(4850);
  });
});

describe("formatMoney", () => {
  it("formats with symbol, grouping and the right decimals", () => {
    expect(formatMoney(123456, "USD")).toBe("$1,234.56");
    expect(formatMoney(123456, "JPY")).toBe("¥123,456");
    expect(formatMoney(5, "USD")).toBe("$0.05");
  });

  it("shows an explicit sign for balances", () => {
    expect(formatMoney(21647, "USD", { signDisplay: "exceptZero" })).toBe("+$216.47");
    expect(formatMoney(-4500, "USD", { signDisplay: "exceptZero" })).toBe("-$45.00");
    expect(formatMoney(0, "USD", { signDisplay: "exceptZero" })).toBe("$0.00");
  });
});
