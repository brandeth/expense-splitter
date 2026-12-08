import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { parseFrankfurterRates, ratesState, type RateTable, type RatesState } from "@/lib/money/rates";
import { getNow } from "./time";

/** Frankfurter v2: European Central Bank reference rates, no API key. */
const DEFAULT_BASE_URL = "https://api.frankfurter.dev/v2";
const TIMEOUT_MS = 5_000;

/**
 * The last table this server instance fetched successfully. When a refresh
 * fails it's served as "outdated" instead of nothing. It lives in memory, so a
 * fresh serverless instance may not have one: then rates are "unavailable" and
 * expense entry asks for the rate by hand.
 */
let lastGood: RateTable | null = null;

function ratesUrl(): string {
  const base = (process.env.CURRENCY_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const quotes = SUPPORTED_CURRENCIES.map((currency) => currency.code)
    .filter((code) => code !== "USD")
    .join(",");
  return `${base}/rates?base=USD&quotes=${quotes}`;
}

/**
 * One request for every supported currency against USD, cached for about an
 * hour ('hours': revalidate hourly, expire after a day without requests).
 * A failed refresh is cached only briefly ('minutes'), so the next try comes
 * soon. Failures are returned, not thrown: a thrown error isn't cached, so
 * every request would hit the provider while it's down.
 */
async function fetchRates(): Promise<{ table: RateTable | null; failed: boolean }> {
  "use cache";
  cacheTag("exchange-rates");
  try {
    const response = await fetch(ratesUrl(), {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const table = parseFrankfurterRates(await response.json(), new Date().toISOString());
    lastGood = table;
    cacheLife("hours");
    return { table, failed: false };
  } catch (error) {
    console.error("Exchange rates unavailable:", error instanceof Error ? error.message : error);
    cacheLife("minutes");
    return { table: lastGood, failed: true };
  }
}

/**
 * Current exchange rates for the UI: live, outdated (with the last good
 * table), or unavailable. Never throws, so a provider outage can't break a page.
 * Read the session-dependent parts of a page separately; this is the same for everyone.
 */
export async function getExchangeRates(): Promise<RatesState> {
  const [fetched, now] = await Promise.all([fetchRates(), getNow()]);
  return ratesState(fetched, now);
}
