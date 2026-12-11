import { describe, expect, it } from "vitest";
import { convertMinor } from "./units";
import {
  crossRate,
  formatRate,
  parseFrankfurterRates,
  parseRate,
  ratesState,
  RATES_OUTDATED_AFTER_MS,
  roundRate,
  type RateTable,
} from "./rates";

// The shape Frankfurter v2 returned for /v2/rates?base=USD&quotes=... on 2026-12-08.
const RESPONSE = [
  { date: "2026-12-08", base: "USD", quote: "AUD", rate: 1.5186 },
  { date: "2026-12-08", base: "USD", quote: "CAD", rate: 1.4243 },
  { date: "2026-12-08", base: "USD", quote: "CHF", rate: 0.85221 },
  { date: "2026-12-08", base: "USD", quote: "CNY", rate: 6.6593 },
  { date: "2026-12-08", base: "USD", quote: "EUR", rate: 0.92237 },
  { date: "2026-12-08", base: "USD", quote: "GBP", rate: 0.76995 },
  { date: "2026-12-08", base: "USD", quote: "INR", rate: 92.68 },
  { date: "2026-12-08", base: "USD", quote: "JPY", rate: 160.72 },
  { date: "2026-12-08", base: "USD", quote: "MXN", rate: 19.8061 },
  { date: "2026-12-08", base: "USD", quote: "PHP", rate: 64.069 },
];

const FETCHED_AT = "2026-12-08T10:00:00.000Z";

function table(): RateTable {
  return parseFrankfurterRates(RESPONSE, FETCHED_AT);
}

describe("parseFrankfurterRates", () => {
  it("builds a USD-based table with every supported currency", () => {
    const t = table();
    expect(t.perUsd.USD).toBe(1);
    expect(t.perUsd.JPY).toBe(160.72);
    expect(Object.keys(t.perUsd)).toHaveLength(11);
    expect(t.perUsd.PHP).toBe(64.069);
    expect(t.date).toBe("2026-12-08");
    expect(t.fetchedAt).toBe(FETCHED_AT);
  });

  it("uses the newest observation date when rows differ", () => {
    const rows = RESPONSE.map((row, i) => ({ ...row, date: i === 0 ? "2026-12-07" : row.date }));
    expect(parseFrankfurterRates(rows, FETCHED_AT).date).toBe("2026-12-08");
  });

  it.each([
    ["an empty array", []],
    ["a non-array", { rates: {} }],
    ["a missing currency", RESPONSE.slice(1)],
    ["a duplicate currency", [...RESPONSE, RESPONSE[0]]],
    ["a different base", RESPONSE.map((row) => ({ ...row, base: "EUR" }))],
    ["an unsupported currency", [...RESPONSE, { ...RESPONSE[0], quote: "SEK" }]],
    ["a zero rate", RESPONSE.map((row, i) => (i === 0 ? { ...row, rate: 0 } : row))],
    ["a string rate", RESPONSE.map((row, i) => (i === 0 ? { ...row, rate: "1.5" } : row))],
    ["a bad date", RESPONSE.map((row, i) => (i === 0 ? { ...row, date: "08/12/2026" } : row))],
  ])("rejects %s", (_label, payload) => {
    expect(() => parseFrankfurterRates(payload, FETCHED_AT)).toThrow();
  });
});

describe("crossRate", () => {
  it("is exactly 1 for the same currency", () => {
    expect(crossRate(table(), "JPY", "JPY")).toBe(1);
  });

  it("goes through USD and keeps 6 significant digits", () => {
    expect(crossRate(table(), "JPY", "USD")).toBe(0.006222); // 1 / 160.72
    expect(crossRate(table(), "USD", "JPY")).toBe(160.72);
    expect(crossRate(table(), "EUR", "GBP")).toBe(0.834752); // 0.76995 / 0.92237 = 0.8347517...
  });

  it("converts a yen expense into a dollar group the way balances will", () => {
    const rate = crossRate(table(), "JPY", "USD");
    expect(convertMinor(42600, "JPY", rate, "USD")).toBe(26506); // ¥42,600 -> $265.06
  });

  it("throws for a currency the table doesn't have", () => {
    expect(() => crossRate(table(), "SEK", "USD")).toThrow();
  });
});

describe("roundRate", () => {
  it("rounds to 6 significant digits", () => {
    expect(roundRate(1 / 3)).toBe(0.333333);
    expect(roundRate(123.456789)).toBe(123.457);
  });
});

describe("ratesState", () => {
  const fetchedAt = Date.parse(FETCHED_AT);

  it("is unavailable without a table", () => {
    expect(ratesState({ table: null, failed: true }, fetchedAt)).toEqual({ status: "unavailable" });
  });

  it("is live when the table is fresh", () => {
    expect(ratesState({ table: table(), failed: false }, fetchedAt + 60_000).status).toBe("live");
  });

  it("is outdated when the last refresh failed", () => {
    expect(ratesState({ table: table(), failed: true }, fetchedAt + 60_000).status).toBe("outdated");
  });

  it("is outdated when the table is older than refreshing allows", () => {
    expect(ratesState({ table: table(), failed: false }, fetchedAt + RATES_OUTDATED_AFTER_MS + 1).status).toBe(
      "outdated",
    );
  });
});

describe("parseRate", () => {
  it.each([
    ["0.0067", 0.0067],
    [" 151.2 ", 151.2],
    [".5", 0.5],
    ["5.", 5],
    ["1,234.5", 1234.5],
  ])("accepts %j", (input, rate) => {
    expect(parseRate(input)).toEqual({ ok: true, rate });
  });

  it.each([
    ["", "Enter the rate as a number, like 0.0067."],
    ["abc", "Enter the rate as a number, like 0.0067."],
    ["-1", "Enter the rate as a number, like 0.0067."],
    ["0", "The rate must be greater than zero."],
    ["0.00000000001", "Use at most 10 decimal places."],
    ["12345678901", "That rate is too large."],
  ])("rejects %j", (input, message) => {
    expect(parseRate(input)).toEqual({ ok: false, message });
  });
});

describe("formatRate", () => {
  it("shows a stored rate without rounding it further", () => {
    expect(formatRate(0.006222)).toBe("0.006222");
    expect(formatRate(160.72)).toBe("160.72");
    expect(formatRate(0.0000012345)).toBe("0.0000012345");
  });
});
