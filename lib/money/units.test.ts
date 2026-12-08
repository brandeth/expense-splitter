import { describe, expect, it } from "vitest";
import { convertMinor, currencyDigits, parseAmount, toMajor, toMinor } from "./units";

describe("currencyDigits", () => {
  it("knows currencies without minor units", () => {
    expect(currencyDigits("USD")).toBe(2);
    expect(currencyDigits("EUR")).toBe(2);
    expect(currencyDigits("JPY")).toBe(0);
  });
});

describe("toMinor / toMajor", () => {
  it("round-trips per currency", () => {
    expect(toMinor(45.5, "USD")).toBe(4550);
    expect(toMinor(142.37, "USD")).toBe(14237); // 142.37 * 100 is 14236.999... in floating point
    expect(toMinor(4850, "JPY")).toBe(4850);
    expect(toMajor(4550, "USD")).toBe(45.5);
    expect(toMajor(4850, "JPY")).toBe(4850);
  });
});

describe("convertMinor", () => {
  it("converts with a major-unit rate and rounds half up", () => {
    expect(convertMinor(84000, "JPY", 0.0067, "USD")).toBe(56280);
    // 4850 * 0.0067 = 32.495 exactly; naive floating point gives 32.49.
    expect(convertMinor(4850, "JPY", 0.0067, "USD")).toBe(3250);
    expect(convertMinor(9600, "EUR", 1.08, "USD")).toBe(10368);
  });

  it("converts into a currency with no minor units", () => {
    expect(convertMinor(10000, "USD", 149.25, "JPY")).toBe(14925);
  });

  it("leaves same-currency amounts alone", () => {
    expect(convertMinor(14237, "USD", 1, "USD")).toBe(14237);
  });
});

describe("parseAmount", () => {
  it("accepts plain and grouped amounts", () => {
    expect(parseAmount("45", "USD")).toEqual({ ok: true, minor: 4500 });
    expect(parseAmount(" 1,234.56 ", "USD")).toEqual({ ok: true, minor: 123456 });
    expect(parseAmount("0.5", "USD")).toEqual({ ok: true, minor: 50 });
    expect(parseAmount("4850", "JPY")).toEqual({ ok: true, minor: 4850 });
  });

  it("rejects zero, negatives and junk with a plain message", () => {
    for (const input of ["0", "0.00", "-5", "abc", "", ".", "1.2.3"]) {
      expect(parseAmount(input, "USD")).toEqual({ ok: false, message: "Please enter a valid amount greater than zero." });
    }
  });

  it("rejects more decimals than the currency allows", () => {
    expect(parseAmount("10.555", "USD")).toEqual({
      ok: false,
      message: "USD amounts can have at most 2 decimal places.",
    });
    expect(parseAmount("4850.5", "JPY")).toEqual({ ok: false, message: "JPY amounts can't have decimals." });
  });
});
