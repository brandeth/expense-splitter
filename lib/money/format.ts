import { toMajor } from "./units";

/**
 * Currency formatting for amounts stored as integer minor units
 * (cents for USD, whole yen for JPY).
 */

/** Display locale. Fixed for now so server and client render identically. */
export const DISPLAY_LOCALE = "en-US";

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(
  currency: string,
  signDisplay: Intl.NumberFormatOptions["signDisplay"],
  currencyDisplay: Intl.NumberFormatOptions["currencyDisplay"] = "symbol",
) {
  const key = `${currency}:${signDisplay}:${currencyDisplay}`;
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.NumberFormat(DISPLAY_LOCALE, { style: "currency", currency, signDisplay, currencyDisplay });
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

/**
 * The same amount with the currency spelled out, for screen readers:
 * "42,600 Japanese yen", "+216.46 US dollars". A symbol alone is ambiguous
 * (¥ is yen or yuan) and some readers skip it.
 */
export function formatMoneySpoken(
  minor: number,
  currency: string,
  { signDisplay = "auto" }: { signDisplay?: Intl.NumberFormatOptions["signDisplay"] } = {},
): string {
  return formatter(currency, signDisplay, "name").format(toMajor(minor, currency));
}

const symbols = new Map<string, string>();

/**
 * The short symbol for a currency, for a prefix inside an amount field:
 * "$" (USD, and also CAD, AUD and MXN, where the currency picker beside it
 * says which), "¥", "€", "£", "₹", "CHF". Falls back to the code.
 */
export function currencySymbol(currency: string): string {
  let symbol = symbols.get(currency);
  if (symbol === undefined) {
    try {
      symbol =
        new Intl.NumberFormat(DISPLAY_LOCALE, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
          .formatToParts(0)
          .find((part) => part.type === "currency")?.value ?? currency;
    } catch {
      symbol = currency;
    }
    symbols.set(currency, symbol);
  }
  return symbol;
}
