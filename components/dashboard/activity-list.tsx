import Link from "next/link";
import { ArrowRight, ChevronDown, HandCoins, Pencil, Repeat } from "lucide-react";
import { cn } from "@/lib/cn";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { DeleteExpenseButton } from "@/components/expenses/delete-expense-button";
import { DeletePaymentButton } from "@/components/settlements/delete-payment-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { CurrencyCode } from "@/components/ui/currency-code";
import { convertExpense, convertSettlement } from "@/lib/domain/balances";
import type { ActivityItem } from "@/lib/domain/dashboard";
import type { Expense, Group, Member, Settlement } from "@/lib/domain/types";
import { formatFullDate } from "@/lib/format/date";
import { formatMoney } from "@/lib/money/format";
import { formatRate } from "@/lib/money/rates";
import { CategoryIcon } from "./category-icon";
import { RelativeTime } from "./relative-time";

const SPLIT_LABELS = { exact: "Exact", percentage: "Percent", shares: "Shares" } as const;
const RECURRING_LABELS = { weekly: "Weekly", biweekly: "Every 2 weeks", monthly: "Monthly" } as const;

function memberOf(group: Group, id: string): Member {
  return group.members.find((member) => member.id === id) ?? { id, name: "Former member", avatarColor: "#64748B" };
}

function displayName(member: Member, userId: string) {
  return member.userId === userId ? "You" : member.name;
}

/**
 * Expenses and settlements, newest first. Each row expands in place (native
 * <details>, so it works without JavaScript and with the keyboard) to show the
 * split, the original and converted amounts, and notes.
 */
export function ActivityList({
  items,
  userId,
  now,
  showGroup = false,
  compact = false,
  editable = false,
  focusAfterDeleteId,
}: {
  items: ActivityItem[];
  userId: string;
  now: number;
  /** Name the group on each row (home dashboard). */
  showGroup?: boolean;
  /** Smaller amounts, for the narrow side column. */
  compact?: boolean;
  /** Offer Edit and Delete in each expanded expense, and Delete in each payment (group dashboard). */
  editable?: boolean;
  /** Where focus goes after an expense is deleted: the list's heading. Required with `editable`. */
  focusAfterDeleteId?: string;
}) {
  return (
    <ul className="divide-y divide-border-subtle">
      {items.map((item) => (
        // py-1 keeps the row's hover highlight off the dividers above and below. Rows off screen skip
        // layout and paint (content-visibility), so a group with hundreds of expenses stays quick;
        // they stay in the accessibility tree and find-in-page. The browser remembers each row's
        // real height once seen ("auto"), so the scrollbar doesn't jump.
        <li key={`${item.kind}-${item.id}`} className="py-1 [contain-intrinsic-size:auto_4.25rem] [content-visibility:auto]">
          {item.kind === "expense" ? (
            <ExpenseRow
              expense={item.expense}
              group={item.group}
              userId={userId}
              now={now}
              showGroup={showGroup}
              compact={compact}
              focusAfterDeleteId={editable ? focusAfterDeleteId : undefined}
            />
          ) : (
            <SettlementRow
              settlement={item.settlement}
              group={item.group}
              userId={userId}
              now={now}
              showGroup={showGroup}
              compact={compact}
              focusAfterDeleteId={editable ? focusAfterDeleteId : undefined}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

// The focus ring is drawn inside the row: the row's <li> clips painting at its edge (content-visibility).
const summaryStyles =
  "flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-bg-tertiary " +
  "focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden sm:px-3";

/**
 * The row's amount in its own currency, with the group-currency figure under
 * it when they differ (the spec: show both original and converted).
 */
function RowAmount({
  minor,
  currency,
  converted,
  groupCurrency,
  compact,
}: {
  minor: number;
  currency: string;
  converted: number | null;
  groupCurrency: string;
  compact: boolean;
}) {
  if (converted === null) return <Amount minor={minor} currency={currency} className={amountStyles(compact)} />;
  return (
    <span className="flex flex-col items-end">
      <Amount minor={minor} currency={currency} className={amountStyles(compact)} />
      <span className="text-xs text-text-secondary">
        <span className="sr-only">, which is </span>
        <Amount minor={converted} currency={groupCurrency} />
      </span>
    </span>
  );
}

/** "1 JPY = 0.0067 USD", with both codes explained. */
function RateLine({ from, to, rate }: { from: string; to: string; rate: number }) {
  return (
    <span className="figures whitespace-nowrap">
      1 <CurrencyCode code={from} /> = {formatRate(rate)} <CurrencyCode code={to} />
    </span>
  );
}

function panelStyles(compact: boolean) {
  return cn(
    "mt-1 mb-2 rounded-md border border-border-subtle bg-bg-secondary px-4 py-3 text-sm",
    compact ? "mx-2" : "ml-12 sm:ml-14",
  );
}

function amountStyles(compact: boolean) {
  return compact ? "font-semibold" : "font-semibold sm:text-lg";
}

function Chevron() {
  return (
    <ChevronDown
      aria-hidden="true"
      className="size-4 shrink-0 text-text-tertiary transition-transform group-open:rotate-180 motion-reduce:transition-none"
    />
  );
}

function ExpenseRow({
  expense,
  group,
  userId,
  now,
  showGroup,
  compact,
  focusAfterDeleteId,
}: {
  expense: Expense;
  group: Group;
  userId: string;
  now: number;
  showGroup: boolean;
  compact: boolean;
  /** Set when the row offers Edit and Delete. */
  focusAfterDeleteId?: string;
}) {
  const payer = memberOf(group, expense.paidBy);
  const converted = convertExpense(expense, group.currency);
  const foreign = expense.currency !== group.currency;
  const splitLabel = expense.splitType !== "equal" ? SPLIT_LABELS[expense.splitType] : null;

  return (
    <details className="group">
      <summary className={summaryStyles}>
        <CategoryIcon category={expense.category} />
        <div className="min-w-0 flex-1">
          <p className={cn("font-medium break-words", !compact && "sm:truncate")}>{expense.description}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-text-secondary">
            <Avatar name={payer.name} color={payer.avatarColor} size="sm" className="size-5 text-[0.55rem]" />
            <span>{displayName(payer, userId)} paid</span>
            <span aria-hidden="true">·</span>
            <RelativeTime iso={expense.date} now={now} className="figures" />
            {showGroup && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{group.name}</span>
              </>
            )}
            {splitLabel && <Badge className="ml-0.5">{splitLabel}</Badge>}
          </p>
        </div>
        <RowAmount
          minor={expense.amount}
          currency={expense.currency}
          converted={foreign ? converted.total : null}
          groupCurrency={group.currency}
          compact={compact}
        />
        <Chevron />
      </summary>

      <div className={panelStyles(compact)}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-text-secondary">Paid by</dt>
          <dd>{payer.name}</dd>
          <dt className="text-text-secondary">Date</dt>
          <dd>{formatFullDate(expense.date)}</dd>
          <dt className="text-text-secondary">Category</dt>
          <dd>{expense.category}</dd>
          {foreign && (
            <>
              <dt className="text-text-secondary">
                In <CurrencyCode code={group.currency} />
              </dt>
              <dd>
                <Amount minor={converted.total} currency={group.currency} />{" "}
                <span className="text-text-secondary">
                  at <RateLine from={expense.currency} to={group.currency} rate={expense.exchangeRate} />
                  {expense.exchangeRateOverridden ? " (rate set by hand)" : ""}
                </span>
              </dd>
            </>
          )}
          {expense.recurring && (
            <>
              <dt className="text-text-secondary">Repeats</dt>
              <dd className="flex items-center gap-1.5">
                <Repeat aria-hidden="true" className="size-3.5 text-text-tertiary" />
                {RECURRING_LABELS[expense.recurring]}
              </dd>
            </>
          )}
        </dl>

        {/* A label, not a heading: one per expanded row would flood the heading list. */}
        <p id={`${expense.id}-split`} className="mt-3 text-xs font-semibold tracking-wider text-text-tertiary uppercase">
          Split {splitLabel ? `by ${splitLabel.toLowerCase()}` : "equally"}
        </p>
        <ul aria-labelledby={`${expense.id}-split`} className="mt-1.5 flex flex-col gap-1.5">
          {expense.splits.map((split) => {
            const member = memberOf(group, split.memberId);
            const share = converted.shares.find((part) => part.memberId === split.memberId)?.amount ?? 0;
            return (
              <li key={split.memberId} className="flex items-center gap-2">
                <Avatar name={member.name} color={member.avatarColor} size="sm" />
                <span className="min-w-0 flex-1 truncate">
                  {displayName(member, userId)}
                  {split.percentage != null && <span className="figures text-text-secondary"> · {split.percentage}%</span>}
                  {split.shares != null && (
                    <span className="figures text-text-secondary">
                      {" "}
                      · {split.shares} {split.shares === 1 ? "share" : "shares"}
                    </span>
                  )}
                </span>
                <span className="text-right">
                  <Amount minor={split.amount} currency={expense.currency} />
                  {foreign && (
                    <span className="block text-xs text-text-secondary">
                      <Amount minor={share} currency={group.currency} />
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        {expense.notes && (
          <p className="mt-3 border-t border-border-subtle pt-3 text-text-secondary">
            <span className="sr-only">Notes: </span>
            {expense.notes}
          </p>
        )}

        {focusAfterDeleteId && (
          <div className="-mx-3 mt-3 -mb-1.5 flex flex-wrap justify-end gap-1 border-t border-border-subtle px-3 pt-2">
            <Link
              href={`/groups/${group.id}/expenses/${expense.id}/edit`}
              className={buttonStyles({ variant: "ghost", size: "sm" })}
              aria-label={`Edit ${expense.description}`}
            >
              <Pencil aria-hidden="true" />
              Edit
            </Link>
            <DeleteExpenseButton
              groupId={group.id}
              expenseId={expense.id}
              description={expense.description}
              focusAfterId={focusAfterDeleteId}
            />
          </div>
        )}
      </div>
    </details>
  );
}

function SettlementRow({
  settlement,
  group,
  userId,
  now,
  showGroup,
  compact,
  focusAfterDeleteId,
}: {
  settlement: Settlement;
  group: Group;
  userId: string;
  now: number;
  showGroup: boolean;
  compact: boolean;
  /** Set when the row offers Delete. */
  focusAfterDeleteId?: string;
}) {
  const from = memberOf(group, settlement.from);
  const to = memberOf(group, settlement.to);
  const foreign = settlement.currency !== group.currency;
  const converted = convertSettlement(settlement, group.currency);

  return (
    <details className="group">
      {/* Settlements get their own icon and badge so they read differently from expenses. */}
      <summary className={summaryStyles}>
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-owed-subtle text-owed"
        >
          <HandCoins className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium break-words">
            {displayName(from, userId)} <span className="font-normal text-text-secondary">paid</span>{" "}
            {displayName(to, userId) === "You" ? "you" : to.name}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-text-secondary">
            <Badge tone="owed">Settlement</Badge>
            <span aria-hidden="true">·</span>
            <RelativeTime iso={settlement.date} now={now} className="figures" />
            {showGroup && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{group.name}</span>
              </>
            )}
          </p>
        </div>
        <RowAmount
          minor={settlement.amount}
          currency={settlement.currency}
          converted={foreign ? converted : null}
          groupCurrency={group.currency}
          compact={compact}
        />
        <Chevron />
      </summary>

      <div className={panelStyles(compact)}>
        <p className="flex flex-wrap items-center gap-2">
          <Avatar name={from.name} color={from.avatarColor} size="sm" />
          {from.name}
          <ArrowRight aria-hidden="true" className="size-4 text-text-tertiary" />
          <span className="sr-only">paid</span>
          <Avatar name={to.name} color={to.avatarColor} size="sm" />
          {to.name}
        </p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-text-secondary">Date</dt>
          <dd>{formatFullDate(settlement.date)}</dd>
          {foreign && (
            <>
              <dt className="text-text-secondary">
                In <CurrencyCode code={group.currency} />
              </dt>
              <dd>
                <Amount minor={converted} currency={group.currency} />{" "}
                <span className="text-text-secondary">
                  at <RateLine from={settlement.currency} to={group.currency} rate={settlement.exchangeRate} />
                </span>
              </dd>
            </>
          )}
        </dl>

        {focusAfterDeleteId && (
          <div className="-mx-3 mt-3 -mb-1.5 flex flex-wrap justify-end gap-1 border-t border-border-subtle px-3 pt-2">
            <DeletePaymentButton
              groupId={group.id}
              settlementId={settlement.id}
              summary={`${from.name} paid ${to.name} ${formatMoney(settlement.amount, settlement.currency)}`}
              focusAfterId={focusAfterDeleteId}
            />
          </div>
        )}
      </div>
    </details>
  );
}
