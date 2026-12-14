import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { parseFrankfurterRates, ratesState, type RateTable, type RatesState } from "@/lib/money/rates";
import { getNow } from "./time";

/** Frankfurter v2: European Central Bank reference rates, no API key. */
const DEFAULT_BASE_URL = "https://api.frankfurter.dev/v2";

/**
 * Frankfurter can take 7-10 s to answer the first request after a quiet
 * spell, then answers in well under a second. So one attempt may take up to
 * 10 s, and a failure worth retrying gets one more try, all within 15 s so a
 * provider outage never holds a page for long.
 */
const ATTEMPT_TIMEOUT_MS = 10_000;
const TOTAL_BUDGET_MS = 15_000;
const RETRY_DELAY_MS = 250;
/** Below this, a retry would likely time out too, so it isn't attempted. */
const MIN_RETRY_MS = 2_000;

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

/** An HTTP error from the provider; only "busy" (429) and server errors (5xx) are worth retrying. */
class ProviderError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

/** A timeout, a dropped connection, or the provider busy or failing. A bad response isn't: it would come back the same. */
function isRetryable(error: unknown): boolean {
  if (error instanceof ProviderError) return error.status === 429 || error.status >= 500;
  if (error instanceof DOMException) return error.name === "TimeoutError";
  return error instanceof TypeError; // fetch's network failure
}

async function requestRates(timeoutMs: number): Promise<RateTable> {
  const response = await fetch(ratesUrl(), {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new ProviderError(response.status);
  return parseFrankfurterRates(await response.json(), new Date().toISOString());
}

/** One attempt, and one retry for a failure worth retrying while the time budget allows it. */
async function requestRatesWithRetry(): Promise<RateTable> {
  const started = Date.now();
  try {
    return await requestRates(ATTEMPT_TIMEOUT_MS);
  } catch (error) {
    const remaining = TOTAL_BUDGET_MS - (Date.now() - started) - RETRY_DELAY_MS;
    if (!isRetryable(error) || remaining < MIN_RETRY_MS) throw error;
    console.warn("Exchange rates: retrying after", error instanceof Error ? error.message : error);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return requestRates(Math.min(ATTEMPT_TIMEOUT_MS, remaining));
  }
}

/**
 * One request for every supported currency against USD (retried once if it
 * times out or the provider fails), cached for about an hour ('hours':
 * revalidate hourly, expire after a day without requests). A failed refresh
 * is cached only briefly ('minutes'), so the next try comes soon. Failures are
 * returned, not thrown: a thrown error isn't cached, so every request would
 * hit the provider while it's down.
 */
async function fetchRates(): Promise<{ table: RateTable | null; failed: boolean }> {
  "use cache";
  cacheTag("exchange-rates");
  try {
    const table = await requestRatesWithRetry();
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
