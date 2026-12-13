import { ArrowRight, Check } from "lucide-react";
import { CategoryIcon } from "@/components/dashboard/category-icon";
import { Amount } from "@/components/ui/amount";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import type { LandingPreview } from "@/lib/domain/landing";
import { formatMoneySpoken } from "@/lib/money/format";
import { cn } from "@/lib/cn";

const firstName = (name: string) => name.split(/\s+/)[0];

/**
 * Inside a `Reveal`, the panels fill in one after another once the card has
 * risen, and each panel's rows follow it. Elsewhere these do nothing.
 */
const PANEL_MS = { balance: 150, recent: 250, settle: 350 };
const ROW_STAGGER_MS = 60;
const after = (ms: number) => ({ "--reveal-after": `${ms}ms` }) as React.CSSProperties;

/**
 * A miniature of the group dashboard, drawn from the sample data. It's a
 * picture, not a control: hidden from assistive tech and never focusable, with
 * a one-sentence summary in its place.
 */
export function ProductPreview({ preview, className }: { preview: LandingPreview; className?: string }) {
  const { group, members, you, yourBalance, balances, recent, suggestions } = preview;
  const nameOf = (id: string) => {
    const member = members.find((m) => m.id === id);
    if (!member) return "Someone";
    return member.id === you.id ? "You" : firstName(member.name);
  };
  const avatarOf = (id: string) => {
    const member = members.find((m) => m.id === id);
    return member ? <Avatar name={member.name} color={member.avatarColor} size="sm" /> : null;
  };
  /** "you" mid-sentence. */
  const spoken = (id: string) => (id === you.id ? "you" : nameOf(id));
  const [first] = suggestions;

  return (
    <figure className={cn("@container relative", className)}>
      <figcaption className="sr-only">
        A preview of the {group.name} dashboard: you&apos;re owed {formatMoneySpoken(yourBalance, group.currency)}, and
        settling up takes {suggestions.length} payments
        {first ? `, starting with ${nameOf(first.from)} paying ${spoken(first.to)} ${formatMoneySpoken(first.amount, group.currency)}` : ""}.
      </figcaption>

      <div aria-hidden="true" inert className="rounded-xl border border-border bg-surface shadow-lg select-none">
        {/* Title bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{group.name}</p>
            <p className="font-mono text-xs text-text-tertiary">
              {group.currency} · {members.length} members
            </p>
          </div>
          <AvatarStack members={members} size="sm" />
        </div>

        <div className="grid gap-3 p-3 @[34rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] @[34rem]:p-4">
          {/* Balances */}
          <div style={after(PANEL_MS.balance)} className="reveal-rise flex flex-col rounded-lg border border-border-subtle p-3">
            <p className="text-xs text-text-secondary">Your balance</p>
            <Amount
              minor={yourBalance}
              currency={group.currency}
              variant="balance"
              showIcon
              className="mt-1 text-xl font-bold"
            />
            <p className="mt-0.5 text-xs text-text-secondary">You&apos;re owed overall</p>
            {/* Narrow previews skip the member list, so the hero stays short on phones.
                Its rows share the height left beside the taller column. */}
            <ul className="mt-3 hidden flex-1 flex-col divide-y divide-border-subtle border-t border-border-subtle @[34rem]:flex">
              {balances.map(({ member, balance }, index) => (
                <li
                  key={member.id}
                  style={after(PANEL_MS.balance + 150 + index * ROW_STAGGER_MS)}
                  className="reveal-rise flex flex-1 items-center gap-2 py-1 text-xs">
                  <Avatar name={member.name} color={member.avatarColor} size="sm" />
                  <span className="min-w-0 flex-1 truncate">{member.id === you.id ? "You" : member.name}</span>
                  <Amount minor={balance} currency={group.currency} variant="balance" className="font-medium" />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            {/* Recent expenses */}
            <div style={after(PANEL_MS.recent)} className="reveal-rise rounded-lg border border-border-subtle">
              <p className="px-3 pt-2.5 text-xs font-semibold">Recent</p>
              <ul className="divide-y divide-border-subtle">
                {recent.map(({ expense, payer, converted }, index) => (
                  <li
                    key={expense.id}
                    style={after(PANEL_MS.recent + 150 + index * ROW_STAGGER_MS)}
                    className="reveal-rise flex items-center gap-2.5 px-3 py-2"
                  >
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-bg-tertiary text-text-secondary">
                      <CategoryIcon category={expense.category} className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium">{expense.description}</span>
                      <span className="block truncate text-[0.6875rem] text-text-tertiary">
                        {payer.id === you.id ? "You" : firstName(payer.name)} paid
                      </span>
                    </span>
                    <span className="text-right">
                      <Amount minor={expense.amount} currency={expense.currency} className="block text-xs font-medium" />
                      {expense.currency !== group.currency && (
                        <Amount
                          minor={converted}
                          currency={group.currency}
                          className="block text-[0.6875rem] text-text-tertiary"
                        />
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Settle up */}
            <div style={after(PANEL_MS.settle)} className="reveal-rise rounded-lg border border-border-subtle p-3">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold">Settle up</p>
                <p className="font-mono text-[0.6875rem] text-text-tertiary">{suggestions.length} payments</p>
              </div>
              <ul className="mt-2 space-y-2">
                {suggestions.slice(0, 2).map((debt, index) => (
                  <li
                    key={`${debt.from}-${debt.to}`}
                    style={after(PANEL_MS.settle + 150 + index * ROW_STAGGER_MS)}
                    className="reveal-rise flex items-center gap-2 text-xs"
                  >
                    {avatarOf(debt.from)}
                    <ArrowRight className="size-3 shrink-0 text-text-tertiary" />
                    {avatarOf(debt.to)}
                    <span className="min-w-0 flex-1 truncate">
                      {nameOf(debt.from)} pays {spoken(debt.to)}
                    </span>
                    <Amount minor={debt.amount} currency={group.currency} className="font-semibold" />
                  </li>
                ))}
              </ul>
              <span
                style={after(PANEL_MS.settle + 150 + 2 * ROW_STAGGER_MS)}
                className="reveal-rise mt-3 flex h-7 items-center justify-center gap-1.5 rounded-md bg-accent-solid text-xs font-semibold text-on-accent">
                <Check className="size-3.5" />
                Record payment
              </span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
