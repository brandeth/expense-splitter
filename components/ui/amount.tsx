import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatMoney, formatMoneySpoken } from "@/lib/money/format";

export type AmountProps = {
  /** Integer minor units (cents, whole yen). */
  minor: number;
  /** ISO 4217 code. */
  currency: string;
  /**
   * balance: colors by direction (owed = positive, owe = negative), adds a
   * +/- sign and an arrow, so direction never relies on color alone.
   * plain: neutral figure.
   */
  variant?: "plain" | "balance";
  /** Show the direction arrow (balance only). */
  showIcon?: boolean;
  className?: string;
};

/**
 * A monetary figure: mono, tabular, never truncated. Screen readers get the
 * currency spelled out ("42,600 Japanese yen") instead of a bare symbol.
 */
export function Amount({ minor, currency, variant = "plain", showIcon = false, className }: AmountProps) {
  if (variant === "plain") {
    return (
      <span className={cn("figures whitespace-nowrap", className)}>
        <span aria-hidden="true">{formatMoney(minor, currency)}</span>
        <span className="sr-only">{formatMoneySpoken(minor, currency)}</span>
      </span>
    );
  }

  const direction = minor > 0 ? "owed" : minor < 0 ? "owe" : "settled";
  const Icon = direction === "owed" ? ArrowDownLeft : direction === "owe" ? ArrowUpRight : null;

  return (
    <span
      className={cn(
        "figures inline-flex items-center gap-1 whitespace-nowrap",
        direction === "owed" && "text-owed",
        direction === "owe" && "text-owe",
        direction === "settled" && "text-text-tertiary",
        className,
      )}
    >
      {showIcon && Icon && <Icon aria-hidden="true" className="size-[0.9em]" />}
      <span aria-hidden="true">{formatMoney(minor, currency, { signDisplay: "exceptZero" })}</span>
      <span className="sr-only">{formatMoneySpoken(minor, currency, { signDisplay: "exceptZero" })}</span>
    </span>
  );
}
