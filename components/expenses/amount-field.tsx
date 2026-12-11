import { useId } from "react";
import { SelectField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { currencySymbol } from "@/lib/money/format";

/**
 * The amount, large and in mono, with its currency beside it and its symbol
 * inside ("$84.00"). The symbol is decorative: the currency picker names the
 * currency. Posts `currency` and `amount`. Shared by the expense form and the
 * payment dialog.
 */
export function AmountField({
  amount,
  onAmountChange,
  currency,
  onCurrencyChange,
  autoFocus,
  amountError,
  currencyError,
}: {
  amount: string;
  onAmountChange: (value: string) => void;
  currency: string;
  onCurrencyChange: (value: string) => void;
  /** true: focus on mount (a page). "dialog": focus when the <Dialog> opens. */
  autoFocus?: boolean | "dialog";
  amountError?: string;
  currencyError?: string;
}) {
  const id = useId();
  const symbol = currencySymbol(currency);
  return (
    <div className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-start gap-3">
      <SelectField
        label="Currency"
        name="currency"
        required
        value={currency}
        onChange={(event) => onCurrencyChange(event.target.value)}
        error={currencyError}
      >
        {SUPPORTED_CURRENCIES.map((option) => (
          <option key={option.code} value={option.code}>
            {option.code}
          </option>
        ))}
      </SelectField>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          Amount
          <span aria-hidden="true" className="ml-0.5 text-error">
            *
          </span>
        </label>
        <div className="relative">
          <span
            aria-hidden="true"
            className="figures pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl font-semibold text-text-secondary sm:text-2xl"
          >
            {symbol}
          </span>
          <input
            id={id}
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            required
            aria-required
            autoFocus={autoFocus === true}
            data-autofocus={autoFocus === "dialog" ? true : undefined}
            placeholder={currency === "JPY" ? "0" : "0.00"}
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
            aria-invalid={amountError ? true : undefined}
            aria-describedby={amountError ? `${id}-error` : undefined}
            className={cn(
              "figures h-10 w-full rounded-md border border-border bg-surface px-3 text-xl font-semibold text-text-primary transition-colors pointer-coarse:h-11 sm:text-2xl",
              "placeholder:text-text-tertiary hover:border-text-tertiary focus-visible:border-accent aria-invalid:border-error",
            )}
            // The mono font makes 1ch one character wide, so the text starts just after the symbol.
            style={{ paddingLeft: `calc(0.75rem + ${symbol.length + 0.4}ch)` }}
          />
        </div>
        {amountError && (
          <p id={`${id}-error`} className="text-sm text-error">
            {amountError}
          </p>
        )}
      </div>
    </div>
  );
}
