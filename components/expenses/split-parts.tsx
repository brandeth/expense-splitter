"use client";

import { useId } from "react";
import { CircleAlert, Info } from "lucide-react";
import { Amount } from "@/components/ui/amount";
import { AmountInput } from "@/components/ui/amount-input";
import { cn } from "@/lib/cn";
import type { SplitPreview, ValueSplitType } from "@/lib/domain/expense-input";
import { describeEqualSplit } from "@/lib/domain/splits";
import type { SplitType } from "@/lib/domain/types";
import { formatMoney } from "@/lib/money/format";

/** What the expense form's wide and phone layouts share: per-person inputs, the split message and the read-back sentence. */

export type ExpenseFormMember = {
  id: string;
  name: string;
  avatarColor: string;
  isYou: boolean;
  /** Left the group, but already in the expense being edited. */
  removed: boolean;
};

export const SPLIT_OPTIONS: ReadonlyArray<{ value: SplitType; label: string }> = [
  { value: "equal", label: "Equal" },
  { value: "exact", label: "Exact" },
  { value: "percentage", label: "Percent" },
  { value: "shares", label: "Shares" },
];

/** The category list's last option, which turns into a text field for a new custom category. */
export const NEW_CATEGORY = "__new__";

export const VALUE_LABELS: Record<ValueSplitType, (name: string) => string> = {
  exact: (name) => `Amount for ${name}`,
  percentage: (name) => `Percentage for ${name}`,
  shares: (name) => `Shares for ${name}`,
};

/** 99.99, 4, 12.5: as typed, with thousands separators and no trailing zeros. */
export function formatWeight(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 4 });
}

export function NotYet() {
  return (
    <>
      <span aria-hidden="true" className="text-text-secondary">
        —
      </span>
      <span className="sr-only">Not worked out yet</span>
    </>
  );
}

export function ValueInput({
  type,
  currency,
  label,
  name,
  value,
  onChange,
  error,
  hideCurrency = false,
}: {
  type: ValueSplitType;
  currency: string;
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Leave out the currency code after an exact amount, where names need the room. */
  hideCurrency?: boolean;
}) {
  const id = useId();
  const suffix = type === "percentage" ? "%" : type === "exact" && !hideCurrency ? currency : null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <AmountInput
        id={id}
        name={name}
        placeholder="0"
        value={value}
        onValueChange={onChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name.replace(":", "-")}-error` : undefined}
        className={cn(
          "figures h-9 rounded-md border border-border bg-surface px-2 text-right text-sm text-text-primary transition-colors pointer-coarse:h-11",
          // Percentages and shares are short, so they leave names more room on phones.
          type === "exact" ? "w-28" : "w-16 sm:w-24",
          "placeholder:text-text-tertiary hover:border-text-tertiary focus-visible:border-accent aria-invalid:border-error",
        )}
      />
      {suffix && (
        <span aria-hidden="true" className={cn("figures text-left text-xs text-text-secondary", type === "exact" ? "w-8" : "w-3")}>
          {suffix}
        </span>
      )}
    </span>
  );
}

/**
 * Under the choices and the table: the equal split in words, a confirmation that the
 * numbers add up, or what's still wrong. Announced politely as it changes.
 */
export function SplitStatus({
  className,
  preview,
  splitType,
  amountMinor,
  currency,
  count,
  showAsError,
}: {
  className?: string;
  preview: SplitPreview;
  splitType: SplitType;
  amountMinor: number | null;
  currency: string;
  count: number;
  showAsError: boolean;
}) {
  let message: string;
  if (preview.ok) {
    if (splitType === "equal" && amountMinor !== null) message = describeEqualSplit(amountMinor, currency, count);
    else if (splitType === "percentage") message = "Percentages add up to 100%.";
    else if (splitType === "shares") {
      const total = preview.splits.reduce((sum, split) => sum + (split.shares ?? 0), 0);
      message = `${total} ${total === 1 ? "share" : "shares"} in total.`;
    }
    else message = `Amounts add up to ${formatMoney(amountMinor ?? 0, currency)}.`;
  } else {
    message = preview.message;
  }
  const isError = !preview.ok && preview.code !== "no-amount" && showAsError;
  return (
    // Focusable, so a failed save can move focus here when the split is what needs fixing.
    <p
      aria-live="polite"
      tabIndex={-1}
      data-invalid={isError || undefined}
      className={cn(
        "flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm",
        className,
        isError ? "border-error text-error" : "border-border-subtle bg-bg-secondary text-text-secondary",
      )}
    >
      {isError ? (
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      ) : (
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
      )}
      <span className={cn(preview.ok && "figures")}>{message}</span>
    </p>
  );
}

const SPLIT_PHRASES: Record<SplitType, string> = {
  equal: "equally",
  exact: "by exact amounts",
  percentage: "by percentage",
  shares: "by shares",
};

/**
 * What Save will record, in words ("You paid $24.50, split equally between 4
 * people."), so a wrong payer or a slipped digit is easy to catch.
 */
export function ReadBack({
  payer,
  amountMinor,
  currency,
  splitType,
  count,
}: {
  payer?: ExpenseFormMember;
  amountMinor: number | null;
  currency: string;
  splitType: SplitType;
  count: number;
}) {
  if (!payer || amountMinor === null || count === 0) {
    return <span className="text-text-secondary">Enter an amount and who&apos;s in to see what will be saved.</span>;
  }
  return (
    <span>
      <span className="font-semibold">{payer.isYou ? "You" : payer.name}</span> paid{" "}
      <Amount minor={amountMinor} currency={currency} className="font-semibold" />, split {SPLIT_PHRASES[splitType]} between{" "}
      {count === 1 ? "1 person" : `${count} people`}.
    </span>
  );
}
