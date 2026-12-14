import Link from "next/link";
import { Amount } from "@/components/ui/amount";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CurrencyCode } from "@/components/ui/currency-code";
import { activeMembers, type GroupCardData } from "@/lib/domain/dashboard";
import { isSettled } from "@/lib/domain/balances";

/** A group at a glance: who's in it, what it has cost, and where you stand. */
export function GroupCard({ data, href }: { data: GroupCardData; href: string }) {
  const { group, totalSpent, expenseCount, yourBalance } = data;
  const members = activeMembers(group);
  const shown = members.slice(0, 5);
  const settledForYou = yourBalance !== null && isSettled(yourBalance);

  return (
    <Link
      href={href}
      className="flex h-full flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-text-tertiary"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-semibold">{group.name}</p>
        <Badge>
          <CurrencyCode code={group.currency} />
        </Badge>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
        <AvatarStack members={shown} size="sm" />
        {members.length > shown.length && <span className="figures">+{members.length - shown.length}</span>}
        <span>
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
      </div>
      <div className="min-h-4 flex-1" />
      <dl className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-3 text-xs text-text-secondary">
        <div>
          <dt>Total spent</dt>
          <dd className="mt-0.5 text-sm font-semibold text-text-primary">
            <Amount minor={totalSpent} currency={group.currency} />
          </dd>
          <dd className="sr-only">
            {expenseCount} {expenseCount === 1 ? "expense" : "expenses"}
          </dd>
        </div>
        <div className="text-right">
          <dt>Your balance</dt>
          <dd className="mt-0.5 text-sm font-semibold">
            {yourBalance === null ? (
              <span className="text-text-secondary">Not a member</span>
            ) : settledForYou ? (
              <span className="text-text-primary">Settled</span>
            ) : (
              <Amount minor={yourBalance} currency={group.currency} variant="balance" />
            )}
          </dd>
        </div>
      </dl>
    </Link>
  );
}
