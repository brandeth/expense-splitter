/**
 * Integer minor units: all money math in the app happens on whole cents
 * (USD, EUR) or whole yen (JPY), never on floating-point major units.
 */

const digitsCache = new Map<string, number>();

/** Number of minor-unit digits for an ISO 4217 code: USD 2, JPY 0. */
export function currencyDigits(currency: string): number {
  let digits = digitsCache.get(currency);
  if (digits === undefined) {
    digits =
      new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
    digitsCache.set(currency, digits);
  }
  return digits;
}

/**
 * Rounds half up after trimming floating-point noise, so 3249.4999999999995
 * (from 4850 * 0.0067 * 100) rounds to 3250 like the exact value would.
 * Only used on non-negative values.
 */
export function roundHalfUp(value: number): number {
  return Math.round(Number(value.toFixed(6)));
}

/** Major units to integer minor units: 45.5 USD -> 4550, 4850 JPY -> 4850. */
export function toMinor(major: number, currency: string): number {
  const scaled = major * 10 ** currencyDigits(currency);
  return Math.sign(scaled) * roundHalfUp(Math.abs(scaled));
}

/** Integer minor units to major units: 4550 USD -> 45.5. */
export function toMajor(minor: number, currency: string): number {
  return minor / 10 ** currencyDigits(currency);
}

/**
 * Converts minor units between currencies with a rate expressed in major
 * units (1 `from` = `rate` `to`), rounding half up to the target's minor unit.
 * convertMinor(84000, "JPY", 0.0067, "USD") -> 56280 ($562.80).
 */
export function convertMinor(minor: number, from: string, rate: number, to: string): number {
  if (from === to && rate === 1) return minor;
  const scaled = minor * rate * 10 ** (currencyDigits(to) - currencyDigits(from));
  return Math.sign(scaled) * roundHalfUp(Math.abs(scaled));
}

export type ParsedAmount = { ok: true; minor: number } | { ok: false; message: string };

/**
 * Parses what a person typed into an amount field. Accepts "1,234.56",
 * "45", "45.5"; rejects zero, negatives, junk and too many decimals for the
 * currency ("JPY amounts can't have decimals").
 */
export function parseAmount(input: string, currency: string): ParsedAmount {
  const cleaned = input.trim().replace(/,/g, "");
  const invalid = { ok: false as const, message: "Please enter a valid amount greater than zero." };
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === "" || cleaned === ".") return invalid;

  const decimals = cleaned.includes(".") ? cleaned.split(".")[1].length : 0;
  const digits = currencyDigits(currency);
  if (decimals > digits) {
    return {
      ok: false,
      message:
        digits === 0
          ? `${currency} amounts can't have decimals.`
          : `${currency} amounts can have at most ${digits} decimal places.`,
    };
  }

  const minor = toMinor(Number(cleaned), currency);
  if (!Number.isSafeInteger(minor) || minor <= 0) return invalid;
  return { ok: true, minor };
}
