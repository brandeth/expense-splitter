import { ExchangeRateField } from "@/components/expenses/exchange-rate-field";
import { getExchangeRates } from "@/lib/data/rates";
import { getNow } from "@/lib/data/time";
import type { RateTable } from "@/lib/money/rates";

// Used for the outdated example when live rates can't be fetched.
const SAMPLE_TABLE: RateTable = {
  perUsd: { USD: 1, EUR: 0.92237, GBP: 0.76995, JPY: 160.72, CAD: 1.4243, AUD: 1.5186, CHF: 0.85221, CNY: 6.6593, INR: 92.68, MXN: 19.8061, PHP: 64.069 },
  date: "2026-12-08",
  fetchedAt: "2026-12-08T10:00:00.000Z",
};

/** The rate field in each state: whatever the server has now, outdated, and unavailable. */
export async function RateDemos() {
  const [rates, now] = await Promise.all([getExchangeRates(), getNow()]);
  const table = rates.status === "unavailable" ? SAMPLE_TABLE : rates.table;
  const day = 24 * 60 * 60 * 1000;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="mb-3 text-sm text-text-secondary">
          Current server state: <strong className="text-text-primary">{rates.status}</strong>. ¥4,850 in a USD group.
        </p>
        <ExchangeRateField from="JPY" to="USD" amountMinor={4850} rates={rates} now={now} />
      </div>
      <div>
        <p className="mb-3 text-sm text-text-secondary">Outdated: the last refresh failed a day ago. €62.40 in a GBP group.</p>
        <ExchangeRateField
          from="EUR"
          to="GBP"
          amountMinor={6240}
          rates={{ status: "outdated", table: { ...table, fetchedAt: new Date(now - day).toISOString() } }}
          now={now}
        />
      </div>
      <div>
        <p className="mb-3 text-sm text-text-secondary">Unavailable: no rates at all, so the rate is typed by hand.</p>
        <ExchangeRateField from="MXN" to="USD" amountMinor={125000} rates={{ status: "unavailable" }} now={now} />
      </div>
      <div>
        <p className="mb-3 text-sm text-text-secondary">Editing an expense whose rate was set by hand.</p>
        <ExchangeRateField
          from="CHF"
          to="EUR"
          amountMinor={4800}
          rates={rates}
          now={now}
          defaultRate={1.05}
          defaultOverridden
        />
      </div>
    </div>
  );
}
