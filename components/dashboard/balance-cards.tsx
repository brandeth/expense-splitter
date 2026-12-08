import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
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
 * Recording a payment arrives with the settlement flow (Phase 7).
 */
export function SuggestionList({ suggestions, showGroup = false }: { suggestions: Suggestion[]; showGroup?: boolean }) {
  return (
    <ul className="flex flex-col divide-y divide-border-subtle">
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
            {/* On narrow screens the amount sits under the sentence, so neither gets squeezed. */}
            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-3">
              <div className="min-w-0 sm:flex-1">
                <p className={yours ? "font-medium" : "text-sm"}>{suggestionSentence(suggestion)}</p>
                {(showGroup || suggestion.small) && (
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {showGroup && suggestion.group.name}
                    {showGroup && suggestion.small && " · "}
                    {suggestion.small && "Small amount, no rush"}
                  </p>
                )}
              </div>
              <div className="mt-1 sm:mt-0">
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
                href={`/groups/${suggestion.group.id}#settle-up`}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-bg-tertiary hover:text-text-primary pointer-coarse:size-11"
                aria-label={`Open ${suggestion.group.name}`}
                title={`Open ${suggestion.group.name}`}
              >
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** The celebratory zero state. */
export function AllSettled({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border-subtle px-4 py-4">
      <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-owed-subtle text-owed">
        <CircleCheck className="size-5" />
      </span>
      <div>
        <p className="font-semibold">All settled up!</p>
        <p className="text-sm text-text-secondary">{message}</p>
      </div>
    </div>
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
}: {
  rows: CategoryTotal[];
  currency: string;
  title?: string;
  titleId: string;
}) {
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  return (
    <Card title={title} titleId={titleId} description={rows.length > 0 ? `${formatMoney(total, currency)} in total` : undefined}>
      {rows.length === 0 ? (
        <p className="text-sm text-text-secondary">Categories show up here once there are expenses.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.category}>
              <div className="flex items-center gap-2.5 text-sm">
                <CategoryIcon category={row.category} className="size-7" />
                <span className="min-w-0 flex-1 truncate">{row.category}</span>
                <Amount minor={row.amount} currency={currency} className="font-medium" />
                <span className="figures w-12 text-right text-xs text-text-secondary">{percent.format(row.permille / 1000)}</span>
              </div>
              <div aria-hidden="true" className="mt-1.5 ml-9.5 h-1 overflow-hidden rounded-full bg-bg-tertiary">
                <div className="h-full rounded-full bg-accent" style={{ width: `${row.permille / 10}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
