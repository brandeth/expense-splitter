import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { isSettled } from "@/lib/domain/balances";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { CategoryTotal, Suggestion } from "@/lib/domain/dashboard";
import type { Member } from "@/lib/domain/types";
import { formatMoney } from "@/lib/money/format";
import { Card } from "./card";
import { CategoryIcon } from "./category-icon";

/** "You owe Taylor Kim", "Jordan Park owes you", "Sam Rivera owes Taylor Kim". */
export function suggestionSentence(suggestion: Suggestion): string {
  if (suggestion.role === "you-pay") return `You owe ${suggestion.toMember.name}`;
  if (suggestion.role === "you-receive") return `${suggestion.fromMember.name} owes you`;
  return `${suggestion.fromMember.name} owes ${suggestion.toMember.name}`;
}

function counterpart(suggestion: Suggestion): Member {
  return suggestion.role === "you-pay" ? suggestion.toMember : suggestion.fromMember;
}

/**
 * Settle-up suggestions, phrased as nudges. The ones involving you come
 * first; amounts too small to bother with are listed quietly at the end.
 * On the group page each row can carry a "Record" button (`action`).
 */
export function SuggestionList({
  suggestions,
  showGroup = false,
  groupHref = (id) => `/groups/${id}`,
  action,
}: {
  suggestions: Suggestion[];
  showGroup?: boolean;
  /** The group's page, for the arrow link shown with `showGroup`. */
  groupHref?: (groupId: string) => string;
  /** A control at the end of each row (the group page's "Record"). */
  action?: (suggestion: Suggestion) => React.ReactNode;
}) {
  return (
    <ul className="@container flex flex-col divide-y divide-border-subtle">
      {suggestions.map((suggestion) => {
        const other = counterpart(suggestion);
        const yours = suggestion.role !== "others";
        return (
          <li
            key={`${suggestion.group.id}-${suggestion.from}-${suggestion.to}`}
            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
          >
            {yours ? (
              <Avatar name={other.name} color={other.avatarColor} />
            ) : (
              <span aria-hidden="true" className="flex -space-x-1.5">
                <Avatar name={suggestion.fromMember.name} color={suggestion.fromMember.avatarColor} size="sm" className="ring-2 ring-surface" />
                <Avatar name={suggestion.toMember.name} color={suggestion.toMember.avatarColor} size="sm" className="ring-2 ring-surface" />
              </span>
            )}
            {/* In a narrow list (a phone, or the group page's side column) the amount sits under
                the sentence, so neither gets squeezed. */}
            <div className="min-w-0 flex-1 @md:flex @md:items-center @md:gap-3">
              <div className="min-w-0 @md:flex-1">
                <p className={yours ? "font-medium" : "text-sm"}>{suggestionSentence(suggestion)}</p>
                {(showGroup || suggestion.small) && (
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {showGroup && suggestion.group.name}
                    {showGroup && suggestion.small && " · "}
                    {suggestion.small && "Small amount, no rush"}
                  </p>
                )}
              </div>
              <div className="mt-1 @md:mt-0">
                {suggestion.role === "you-pay" ? (
                  <Amount minor={-suggestion.amount} currency={suggestion.group.currency} variant="balance" showIcon className="font-semibold" />
                ) : suggestion.role === "you-receive" ? (
                  <Amount minor={suggestion.amount} currency={suggestion.group.currency} variant="balance" showIcon className="font-semibold" />
                ) : (
                  <Amount minor={suggestion.amount} currency={suggestion.group.currency} className="text-sm" />
                )}
              </div>
            </div>
            {showGroup && (
              <Link
                href={`${groupHref(suggestion.group.id)}#settle-up`}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-bg-tertiary hover:text-text-primary pointer-coarse:size-11"
                aria-label={`Open ${suggestion.group.name}`}
                title={`Open ${suggestion.group.name}`}
              >
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
            {action?.(suggestion)}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The celebratory zero state. With `celebrate` (the moment a payment brings
 * the group to zero) the check draws itself in; with reduced motion it's
 * simply there.
 */
export function AllSettled({
  message,
  payments,
  celebrate = false,
}: {
  message: string;
  /** What settling took: shown as "3 payments · $412.80 moved" when there were any. */
  payments?: { count: number; moved: number; currency: string };
  celebrate?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border-subtle px-4 py-4">
      <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-owed-subtle text-owed">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="size-5">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            pathLength={1}
            className={celebrate ? "animate-draw [stroke-dasharray:1] motion-reduce:animate-none" : undefined}
          />
        </svg>
      </span>
      <div>
        <p className="font-semibold">All settled up!</p>
        <p className="text-sm text-text-secondary">{message}</p>
        {payments && payments.count > 0 && (
          <p className="mt-1 text-sm text-text-secondary">
            {payments.count} {payments.count === 1 ? "payment" : "payments"} ·{" "}
            <Amount minor={payments.moved} currency={payments.currency} className="text-text-primary" /> moved
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Your position in one group, at the top of its side column: what you're owed
 * or owe in words and as a large figure, then what you paid and your share.
 * The border takes the balance's color; the figure keeps its sign and the
 * heading says it in words, so color is never the only cue.
 */
export function GroupBalanceCard({
  position,
  currency,
}: {
  /** Null when you aren't a member of the group. */
  position: { balance: number; paid: number; share: number } | null;
  currency: string;
}) {
  const settled = !position || isSettled(position.balance);
  const owed = !settled && position.balance > 0;
  const Icon = settled ? Check : owed ? ArrowDownLeft : ArrowUpRight;
  const heading = !position ? "You're not in this group" : settled ? "You're all square" : owed ? "You are owed" : "You owe";
  const note = !position
    ? "Balances below cover its members."
    : settled
      ? "Nothing to pay or collect here."
      : owed
        ? "Others owe you across this group."
        : "You owe others in this group.";

  return (
    <section
      aria-labelledby="your-balance"
      className={cn(
        "rounded-lg border bg-surface p-4 sm:p-5",
        settled ? "border-border" : owed ? "border-owed/50" : "border-owe/50",
      )}
    >
      <div className="flex gap-4">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-md",
            settled ? "bg-bg-tertiary text-text-secondary" : owed ? "bg-owed-subtle text-owed" : "bg-owe-subtle text-owe",
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id="your-balance" className="text-sm text-text-secondary">
            {heading}
          </h2>
          {position && (
            <p className="mt-0.5 text-3xl font-bold">
              {settled ? (
                <Amount minor={0} currency={currency} />
              ) : (
                <Amount minor={position.balance} currency={currency} variant="balance" />
              )}
            </p>
          )}
          <p className="mt-1 text-xs text-text-secondary">{note}</p>
        </div>
      </div>
      {position && (
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border-subtle pt-4">
          <div>
            <dt className="text-xs text-text-secondary">You paid</dt>
            <dd className="mt-0.5 font-semibold">
              <Amount minor={position.paid} currency={currency} />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-secondary">Your share</dt>
            <dd className="mt-0.5 font-semibold">
              <Amount minor={position.share} currency={currency} />
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}

/** Every member's net balance. Scales to large groups as a plain list. */
export function MemberBalances({
  rows,
  currency,
  userId,
  manageHref,
}: {
  rows: Array<{ member: Member; balance: number }>;
  currency: string;
  userId: string;
  manageHref?: string;
}) {
  return (
    <Card
      title="Member balances"
      titleId="member-balances"
      description="Positive means owed money. They always add up to zero."
      action={manageHref ? { href: manageHref, label: "Manage" } : undefined}
    >
      <ul className="flex flex-col gap-3">
        {rows.map(({ member, balance }) => (
          <li key={member.id} className="flex items-center gap-3">
            <Avatar name={member.name} color={member.avatarColor} />
            <span className="min-w-0 flex-1 truncate text-sm">
              {member.name}
              {member.userId === userId && <Badge className="ml-2">You</Badge>}
            </span>
            <Amount minor={balance} currency={currency} variant="balance" className="text-sm font-semibold" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Spending per category with proportional bars; the figures are all in text. */
export function CategoryBreakdown({
  rows,
  currency,
  title = "Spending by category",
  titleId,
  filteredBy,
  hrefFor,
  selected,
}: {
  rows: CategoryTotal[];
  currency: string;
  title?: string;
  titleId: string;
  /** The active filters in words, when the rows only cover matching expenses. */
  filteredBy?: string[];
  /** Makes each row a link that filters the activity to that category. */
  hrefFor?: (category: string) => string;
  /** The category the activity is filtered to, marked as current. */
  selected?: string | null;
}) {
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const filtered = Boolean(filteredBy?.length);
  const description =
    rows.length > 0
      ? `${formatMoney(total, currency)} in total${filtered ? `, filtered: ${filteredBy!.join(" · ")}` : ""}`
      : undefined;
  return (
    <Card title={title} titleId={titleId} description={description}>
      {rows.length === 0 ? (
        <p className="text-sm text-text-secondary">
          {filtered ? "No expenses match these filters." : "Categories show up here once there are expenses."}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {rows.map((row) => {
            const content = (
              <>
                <div className="flex items-center gap-2.5 text-sm">
                  <CategoryIcon category={row.category} className="size-7" />
                  <span className="min-w-0 flex-1 truncate">{row.category}</span>
                  <Amount minor={row.amount} currency={currency} className="font-medium" />
                  <span className="figures w-12 text-right text-xs text-text-secondary">{percent.format(row.permille / 1000)}</span>
                </div>
                <div aria-hidden="true" className="mt-1.5 ml-9.5 h-1 overflow-hidden rounded-full bg-bg-tertiary">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${row.permille / 10}%` }} />
                </div>
              </>
            );
            return (
              <li key={row.category}>
                {hrefFor ? (
                  <Link
                    href={hrefFor(row.category)}
                    scroll={false}
                    aria-current={selected === row.category ? "true" : undefined}
                    title={`Show only ${row.category}`}
                    className="block rounded-md px-2 py-1.5 transition-colors hover:bg-bg-tertiary aria-[current]:bg-accent-subtle"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="px-2 py-1.5">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
