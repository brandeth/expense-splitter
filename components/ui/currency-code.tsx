import { cn } from "@/lib/cn";
import { currencyName } from "@/lib/money/currencies";

/**
 * A currency code with its name attached: "CHF" shows "Swiss Franc" on hover,
 * and screen readers hear the name (many don't read an abbr's title).
 */
export function CurrencyCode({ code, className }: { code: string; className?: string }) {
  const name = currencyName(code);
  if (name === code) return <span className={className}>{code}</span>;
  return (
    <abbr title={name} className={cn("no-underline", className)}>
      <span aria-hidden="true">{code}</span>
      <span className="sr-only">{name}</span>
    </abbr>
  );
}
