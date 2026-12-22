"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pencil, RotateCcw, TriangleAlert } from "lucide-react";
import { Amount } from "@/components/ui/amount";
import { Button } from "@/components/ui/button";
import { CurrencyCode } from "@/components/ui/currency-code";
import { TextField } from "@/components/ui/field";
import { formatFullDate, formatRelativeDate } from "@/lib/format/date";
import { crossRate, formatRate, parseRate, type RatesState } from "@/lib/money/rates";
import { convertMinor } from "@/lib/money/units";

/** A rate being set by hand, so it survives the field being mounted again (a phone turned sideways). */
export type RateDraft = { overriding: boolean; typed: string };

export type ExchangeRateFieldProps = {
  /** The expense's currency. */
  from: string;
  /** The group's currency. */
  to: string;
  /** The amount typed so far, in minor units of `from`, for the converted preview. */
  amountMinor?: number | null;
  rates: RatesState;
  /** For pages that read the clock on the server (getNow), so "updated 2 hr ago" matches. */
  now: number;
  /**
   * Editing a saved expense in this currency: its stored rate and whether it
   * was set by hand. A stored rate is kept as it is, never swapped for today's
   * live rate, so editing an expense doesn't change its value.
   */
  defaultRate?: number;
  defaultOverridden?: boolean;
  /** A server-side error for the rate. */
  error?: string;
  /** Told the rate in use whenever it changes (null while there's no valid one), for previews outside the field. */
  onRateChange?: (rate: number | null) => void;
  /** What `onDraftChange` last reported, to start from. */
  draft?: RateDraft | null;
  /** Told when someone changes the rate or switches between their own and the automatic one. */
  onDraftChange?: (draft: RateDraft) => void;
};

/**
 * The exchange rate for a foreign-currency expense. Uses the live rate unless
 * the person sets their own (e.g. what their card actually charged). When
 * live rates are outdated it says so; when there are none it asks for the
 * rate, so entry is never blocked.
 *
 * Posts `exchangeRate` and `exchangeRateOverridden`. Give it `key={from}` so
 * switching currency starts again from the live rate.
 */
export function ExchangeRateField({
  from,
  to,
  amountMinor = null,
  rates,
  now,
  defaultRate,
  defaultOverridden = false,
  error,
  onRateChange,
  draft,
  onDraftChange,
}: ExchangeRateFieldProps) {
  const liveRate = from !== to && rates.status !== "unavailable" ? crossRate(rates.table, from, to) : null;
  // The rate used unless one is typed: the saved one when editing, otherwise the live one.
  const savedRate = defaultRate !== undefined && !defaultOverridden ? defaultRate : null;
  const autoRate = savedRate ?? liveRate;
  const [overriding, setOverriding] = useState(
    draft?.overriding ?? (defaultOverridden || (from !== to && autoRate === null)),
  );
  const [typed, setTyped] = useState(() => {
    if (draft) return draft.typed;
    const initial = defaultOverridden ? defaultRate : (autoRate ?? defaultRate);
    return initial ? formatRate(initial).replace(/,/g, "") : "";
  });
  const noticeId = useId();

  // The button that was pressed disappears, so focus follows the change:
  // into the rate input, or back to "Use a different rate".
  const inputRef = useRef<HTMLInputElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (overriding ? inputRef.current : editButtonRef.current)?.focus();
  }, [overriding]);

  const parsed = parseRate(typed);
  const rate = from === to ? 1 : overriding ? (parsed.ok ? parsed.rate : null) : autoRate;
  useEffect(() => onRateChange?.(rate), [rate, onRateChange]);

  if (from === to) {
    return (
      <>
        <input type="hidden" name="exchangeRate" value="1" />
        <input type="hidden" name="exchangeRateOverridden" value="false" />
      </>
    );
  }

  const typedError = overriding && typed.trim() !== "" && !parsed.ok ? parsed.message : undefined;
  const converted = rate !== null && amountMinor ? convertMinor(amountMinor, from, rate, to) : null;

  return (
    <fieldset
      className="flex flex-col gap-3"
      aria-describedby={rates.status !== "live" && savedRate === null ? noticeId : undefined}
    >
      <legend className="mb-1 text-sm font-medium">
        Exchange rate, <CurrencyCode code={from} /> to <CurrencyCode code={to} />
      </legend>

      {savedRate === null && <RatesNotice id={noticeId} rates={rates} now={now} />}

      {overriding ? (
        <TextField
          ref={inputRef}
          label={`1 ${from} in ${to}`}
          inputMode="decimal"
          autoComplete="off"
          required
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value);
            onDraftChange?.({ overriding: true, typed: event.target.value });
          }}
          hint={
            savedRate !== null
              ? `The saved rate is ${formatRate(savedRate)}.`
              : liveRate !== null
                ? `The live rate is ${formatRate(liveRate)}. Use your own if you were charged a different one.`
                : "For example from your card statement or the exchange booth."
          }
          error={typedError ?? error}
        />
      ) : (
        autoRate !== null && (
          <p className="figures text-sm">
            1 <CurrencyCode code={from} /> = {formatRate(autoRate)} <CurrencyCode code={to} />
            {savedRate !== null ? (
              <span className="ml-2 font-sans text-text-secondary">Saved with this expense</span>
            ) : (
              rates.status !== "unavailable" && (
                <span className="ml-2 font-sans text-text-secondary">
                  ECB rate for {formatFullDate(`${rates.table.date}T12:00:00Z`)}
                </span>
              )
            )}
          </p>
        )
      )}

      {converted !== null && amountMinor !== null && (
        <p className="text-sm text-text-secondary">
          <Amount minor={amountMinor} currency={from} /> is{" "}
          <Amount minor={converted} currency={to} className="font-semibold text-text-primary" /> in this group.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {!overriding && (
          <Button
            ref={editButtonRef}
            variant="ghost"
            size="sm"
            onClick={() => {
              moveFocus.current = true;
              setOverriding(true);
              onDraftChange?.({ overriding: true, typed });
            }}
          >
            <Pencil aria-hidden="true" />
            Use a different rate
          </Button>
        )}
        {overriding && autoRate !== null && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              moveFocus.current = true;
              setOverriding(false);
              const automatic = formatRate(autoRate).replace(/,/g, "");
              setTyped(automatic);
              onDraftChange?.({ overriding: false, typed: automatic });
            }}
          >
            <RotateCcw aria-hidden="true" />
            {savedRate !== null ? "Use the saved rate" : "Use the live rate"}
          </Button>
        )}
      </div>

      <input type="hidden" name="exchangeRate" value={overriding ? typed.trim() : String(autoRate ?? "")} />
      <input type="hidden" name="exchangeRateOverridden" value={overriding ? "true" : "false"} />
    </fieldset>
  );
}

/** Says when rates can't be trusted to be current, or aren't there at all. */
function RatesNotice({ id, rates, now }: { id: string; rates: RatesState; now: number }) {
  if (rates.status === "live") return null;
  return (
    // Warning color is under 4.5:1 for small text in light mode, so only the icon and border use it.
    <p id={id} className="flex items-start gap-2 rounded-md border border-warning px-3 py-2 text-sm">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
      <span>
        {rates.status === "outdated" ? (
          <>
            Rates may be outdated. They were last updated {updatedPhrase(rates.table.fetchedAt, now)}. Check the
            rate, or set your own.
          </>
        ) : (
          <>Live exchange rates aren&apos;t available right now. Enter the rate you used, and you can still save.</>
        )}
      </span>
    </p>
  );
}

/** "3 hr ago", "yesterday", "on Nov 20": reads naturally after "last updated". */
function updatedPhrase(iso: string, now: number): string {
  const relative = formatRelativeDate(iso, now);
  if (relative === "Yesterday") return "yesterday";
  return /ago|now/.test(relative) ? relative : `on ${relative}`;
}
