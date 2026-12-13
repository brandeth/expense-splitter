import { ArrowRight, ChartPie, Coins, HandCoins, Split, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";
import { Amount } from "@/components/ui/amount";
import { SPLIT_EXAMPLE, type LandingPreview } from "@/lib/domain/landing";
import { formatRate } from "@/lib/money/rates";

/**
 * Each card reveals on its own when it scrolls in, so stacked on a phone none
 * waits on another. Side by side, a row fills in left to right: these delays
 * follow the grid (one column, two from sm, four from xl).
 */
const CARD_DELAY = [
  "[--reveal-delay:100ms]",
  "[--reveal-delay:100ms] sm:[--reveal-delay:200ms]",
  "[--reveal-delay:100ms] xl:[--reveal-delay:300ms]",
  "[--reveal-delay:100ms] sm:[--reveal-delay:200ms] xl:[--reveal-delay:400ms]",
];
/** When a card's example figure fills in, after the card itself. */
const FIGURE_AFTER = 380;
const after = (ms: number) => ({ "--reveal-after": `${ms}ms` }) as React.CSSProperties;

const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** The four feature highlights, each with a real figure from the sample data. */
export function Features({ preview }: { preview: LandingPreview }) {
  const { group, foreign, suggestions, directDebtCount, categories, totalSpent } = preview;
  const [topCategory] = categories;

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Feature
        index={0}
        icon={Split}
        title="Split it any way"
        text="Equally, by exact amounts, percentages or shares. The cents always add up to the total, down to the last one."
      >
        <span className="text-text-secondary">
          <Amount minor={SPLIT_EXAMPLE.total} currency={SPLIT_EXAMPLE.currency} /> ÷ 3
        </span>
        <span className="flex flex-wrap gap-x-1.5">
          {SPLIT_EXAMPLE.shares.map((share, index) => (
            <span key={index} style={after(FIGURE_AFTER + index * 80)} className="reveal-rise">
              <Amount minor={share} currency={SPLIT_EXAMPLE.currency} className="font-semibold" />
            </span>
          ))}
        </span>
      </Feature>

      <Feature
        index={1}
        icon={Coins}
        title="Any currency"
        text="Log it in yen, see it in dollars. The rate is saved with each expense, so balances never drift."
      >
        {foreign && (
          <>
            <span className="flex items-center gap-1.5">
              <Amount minor={foreign.expense.amount} currency={foreign.expense.currency} className="text-text-secondary" />
              <ArrowRight aria-hidden="true" className="size-3.5 text-text-tertiary" />
              <span style={after(FIGURE_AFTER)} className="reveal-rise">
                <Amount minor={foreign.converted} currency={group.currency} className="font-semibold" />
              </span>
            </span>
            <span className="text-text-tertiary">
              1 {foreign.expense.currency} = {formatRate(foreign.expense.exchangeRate)} {group.currency}
            </span>
          </>
        )}
      </Feature>

      <Feature
        index={2}
        icon={HandCoins}
        title="Settle in fewer payments"
        text="Settle up suggests the fewest payments to get everyone back to zero. Record them in full or in parts."
      >
        <span className="text-text-secondary">{group.name}</span>
        <span>
          {directDebtCount} debts <ArrowRight aria-hidden="true" className="inline size-3.5 text-text-tertiary" />{" "}
          <span style={after(FIGURE_AFTER)} className="reveal-rise inline-block font-semibold">
            {suggestions.length} payments
          </span>
        </span>
      </Feature>

      <Feature
        index={3}
        icon={ChartPie}
        title="See where it goes"
        text="Spending by category, with filters for dates and people that combine: what did you pay for food in March?"
      >
        {topCategory && (
          <>
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate font-sans">{topCategory.category}</span>
              <span className="font-semibold">{percent.format(topCategory.permille / 1000)}</span>
            </span>
            <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-bg-tertiary">
              <span
                style={{ width: `${topCategory.permille / 10}%`, ...after(FIGURE_AFTER) }}
                className="reveal-grow block h-full rounded-full bg-accent"
              />
            </span>
            <span className="text-text-tertiary">
              of <Amount minor={totalSpent} currency={group.currency} /> on the trip
            </span>
          </>
        )}
      </Feature>
    </ul>
  );
}

function Feature({
  index,
  icon: Icon,
  title,
  text,
  children,
}: {
  index: number;
  icon: LucideIcon;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal as="li" className={`reveal-rise flex flex-col rounded-lg border border-border bg-surface p-5 ${CARD_DELAY[index]}`}>
      <span aria-hidden="true" className="reveal-pop inline-flex size-10 [--reveal-after:120ms] items-center justify-center rounded-md bg-accent-subtle text-accent">
        <Icon className="size-5" />
      </span>
      <h3 className="reveal-rise mt-4 font-semibold [--reveal-after:160ms]">{title}</h3>
      <p className="reveal-rise mt-1.5 flex-1 text-sm text-text-secondary [--reveal-after:220ms]">{text}</p>
      {/* An example figure, worked out by the same code as the app. */}
      <p className="reveal-rise mt-4 flex flex-col gap-1 rounded-md [--reveal-after:300ms] border border-border-subtle bg-bg-secondary px-3 py-2.5 font-mono text-xs tabular-nums">
        {children}
      </p>
    </Reveal>
  );
}
