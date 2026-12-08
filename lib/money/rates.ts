import { SUPPORTED_CURRENCIES } from "./currencies";
import { DISPLAY_LOCALE } from "./format";

/**
 * Exchange rates. Pure and client-safe: fetching lives in lib/data/rates.ts.
 *
 * Rates are stored per expense as "1 unit of the expense currency = rate
 * units of the group currency", the same direction as the sample data
 * (JPY in a USD group: 0.0067).
 */

/** One fetch from the provider: every supported currency against USD. */
export type RateTable = {
  /** Units of each currency per 1 USD. Always includes USD = 1. */
  perUsd: Record<string, number>;
  /** The newest observation date the provider reported (YYYY-MM-DD). ECB rates skip weekends and holidays. */
  date: string;
  /** When this server fetched the table (ISO 8601). */
  fetchedAt: string;
};

/** What the server hands to the UI. */
export type RatesState =
  | { status: "live"; table: RateTable }
  /** The last good table, because refreshing failed or it's older than it should be. */
  | { status: "outdated"; table: RateTable }
  /** Nothing to show: entry still works with a rate typed by hand. */
  | { status: "unavailable" };

/** Rates keep 6 significant digits: more precise than the source, and well within numeric(20, 10). */
export const RATE_SIGNIFICANT_DIGITS = 6;

/** Rates refresh hourly; a table older than this means refreshing has been failing. */
export const RATES_OUTDATED_AFTER_MS = 3 * 60 * 60 * 1000;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates a Frankfurter v2 `/rates?base=USD&quotes=...` response: an array
 * of { date, base, quote, rate }. Every supported currency must be present,
 * once, with a positive finite rate. Anything else throws, so a bad response
 * is treated like a failed request and never reaches a stored expense.
 */
export function parseFrankfurterRates(payload: unknown, fetchedAt: string): RateTable {
  if (!Array.isArray(payload) || payload.length === 0) throw new Error("Empty rates response");
  const perUsd: Record<string, number> = { USD: 1 };
  let date = "";
  for (const row of payload as unknown[]) {
    if (!row || typeof row !== "object") throw new Error("Invalid rates response");
    const { base, quote, rate, date: rowDate } = row as Record<string, unknown>;
    if (
      base !== "USD" ||
      typeof quote !== "string" ||
      quote === "USD" ||
      !SUPPORTED_CURRENCIES.some((currency) => currency.code === quote) ||
      Object.hasOwn(perUsd, quote) ||
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate <= 0 ||
      typeof rowDate !== "string" ||
      !DATE.test(rowDate) ||
      Number.isNaN(Date.parse(rowDate))
    ) {
      throw new Error("Invalid rates response");
    }
    perUsd[quote] = rate;
    if (rowDate > date) date = rowDate;
  }
  const missing = SUPPORTED_CURRENCIES.filter((currency) => !Object.hasOwn(perUsd, currency.code));
  if (missing.length > 0) throw new Error(`Rates response is missing ${missing.map((c) => c.code).join(", ")}`);
  return { perUsd, date, fetchedAt };
}

/** Rounds to RATE_SIGNIFICANT_DIGITS: 1 / 160.72 -> 0.006222. */
export function roundRate(rate: number): number {
  return Number(rate.toPrecision(RATE_SIGNIFICANT_DIGITS));
}

/**
 * 1 `from` = crossRate(...) `to`, through USD: crossRate(t, "JPY", "USD") is
 * 1 / perUsd.JPY. Same currency is exactly 1.
 */
export function crossRate(table: RateTable, from: string, to: string): number {
  if (from === to) return 1;
  const fromPerUsd = table.perUsd[from];
  const toPerUsd = table.perUsd[to];
  if (!fromPerUsd || !toPerUsd) throw new Error(`No rate for ${from} to ${to}`);
  return roundRate(toPerUsd / fromPerUsd);
}

/**
 * Decides what the UI says about rates. `failed` is true when the latest
 * refresh failed and `table` is the last good one.
 */
export function ratesState(fetched: { table: RateTable | null; failed: boolean }, now: number): RatesState {
  if (!fetched.table) return { status: "unavailable" };
  const age = now - Date.parse(fetched.table.fetchedAt);
  if (fetched.failed || age > RATES_OUTDATED_AFTER_MS) return { status: "outdated", table: fetched.table };
  return { status: "live", table: fetched.table };
}

export type ParsedRate = { ok: true; rate: number } | { ok: false; message: string };

/**
 * Parses a rate typed by hand. Accepts "0.0067" and "151.2"; rejects zero,
 * negatives, junk and more precision than the database stores.
 */
export function parseRate(input: string): ParsedRate {
  const cleaned = input.trim().replace(/,/g, "");
  if (!/^\d*\.?\d+$/.test(cleaned) && !/^\d+\.$/.test(cleaned)) {
    return { ok: false, message: "Enter the rate as a number, like 0.0067." };
  }
  const rate = Number(cleaned);
  if (!Number.isFinite(rate) || rate <= 0) return { ok: false, message: "The rate must be greater than zero." };
  const [whole, decimals = ""] = cleaned.split(".");
  if (decimals.length > 10) return { ok: false, message: "Use at most 10 decimal places." };
  if (whole.replace(/^0+/, "").length > 10) return { ok: false, message: "That rate is too large." };
  return { ok: true, rate };
}

// Stored rates carry at most 10 decimals (numeric(20, 10)), so this shows them exactly.
const rateFormat = new Intl.NumberFormat(DISPLAY_LOCALE, { maximumFractionDigits: 10 });

/** "0.006222", "160.72": a rate for display, never rounded further than it's stored. */
export function formatRate(rate: number): string {
  return rateFormat.format(rate);
}
