import { toMajor } from "./units";

/**
 * Currency formatting for amounts stored as integer minor units
 * (cents for USD, whole yen for JPY).
 */

/** Display locale. Fixed for now so server and client render identically. */
export const DISPLAY_LOCALE = "en-US";

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(currency: string, signDisplay: Intl.NumberFormatOptions["signDisplay"]) {
  const key = `${currency}:${signDisplay}`;
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.NumberFormat(DISPLAY_LOCALE, { style: "currency", currency, signDisplay });
    formatters.set(key, cached);
  }
  return cached;
}

/**
 * Formats integer minor units: formatMoney(123456, "USD") -> "$1,234.56",
 * formatMoney(123456, "JPY") -> "¥123,456". Pass signDisplay "exceptZero"
 * for balances ("+$216.47", "-$45.00").
 */
export function formatMoney(
  minor: number,
  currency: string,
  { signDisplay = "auto" }: { signDisplay?: Intl.NumberFormatOptions["signDisplay"] } = {},
): string {
  return formatter(currency, signDisplay).format(toMajor(minor, currency));
}
