import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Plus, Receipt, Scale, Users } from "lucide-react";
import { ActivityList } from "@/components/dashboard/activity-list";
import { AllSettled, CategoryBreakdown, SuggestionList } from "@/components/dashboard/balance-cards";
import { Card, StatCard } from "@/components/dashboard/card";
import { GroupCard } from "@/components/dashboard/group-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { DashboardSkeleton } from "@/components/dashboard/skeletons";
import { Amount } from "@/components/ui/amount";
import { buttonStyles } from "@/components/ui/button";
import { requireUser } from "@/lib/data/auth";
import { getGroups } from "@/lib/data/groups";
import { getNow } from "@/lib/data/time";
import {
  activityFeed,
  categoryBreakdown,
  groupCard,
  totalsByCurrency,
  yourSuggestions,
  type CurrencyTotals,
} from "@/lib/domain/dashboard";
import type { Group } from "@/lib/domain/types";
import { AddExampleGroupsButton } from "./add-example-groups-button";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Where you stand across all your groups."
        actions={
          <Link href="/groups/new" className={buttonStyles()}>
            <Plus aria-hidden="true" />
            New group
          </Link>
        }
      />
      <Suspense fallback={<DashboardSkeleton label="Loading your groups" />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const [groups, user, now] = await Promise.all([getGroups(), requireUser(), getNow()]);
  if (groups.length === 0) return <NoGroups />;

  const totals = totalsByCurrency(groups, user.id);
  const suggestions = yourSuggestions(groups, user.id);
  const feed = activityFeed(groups);
  const recentExpenses = feed.filter((item) => item.kind === "expense").slice(0, 6);
  const recentPayments = feed.filter((item) => item.kind === "settlement").slice(0, 5);
  const allSettled = totals.every((t) => t.owe === 0 && t.owed === 0);

  return (
    <div className="mt-6">
      <h2 className="sr-only">Your totals</h2>
      <div className="grid gap-3 min-[25rem]:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Scale} label="Net balance" tone="accent" footnote={`Across ${groups.length} ${groups.length === 1 ? "group" : "groups"}`}>
          <PerCurrency totals={totals} pick={(t) => t.net} variant="balance" />
        </StatCard>
        <StatCard icon={ArrowUpRight} label="You owe" tone="owe" footnote={peopleNote(totals, "oweToCount", "To")}>
          <PerCurrency totals={totals} pick={(t) => t.owe} />
        </StatCard>
        <StatCard icon={ArrowDownLeft} label="You're owed" tone="owed" footnote={peopleNote(totals, "owedByCount", "From")}>
          <PerCurrency totals={totals} pick={(t) => t.owed} />
        </StatCard>
        <StatCard icon={Receipt} label="Your spending" footnote="Your share of all expenses">
          <PerCurrency totals={totals} pick={(t) => t.yourSpending} />
        </StatCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_var(--detail-pane-width)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card title="Your groups" titleId="your-groups" action={{ href: "/groups/new", label: "New group" }}>
            <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {groups.map((group) => (
                <li key={group.id}>
                  <GroupCard data={groupCard(group, user.id)} />
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Settle up" titleId="settle-up" description="Payments that would square you up, group by group.">
            {suggestions.length > 0 ? (
              <SuggestionList suggestions={suggestions} showGroup />
            ) : (
              <AllSettled
                message={allSettled ? "Nobody owes anything in any of your groups." : "Nothing worth settling right now."}
              />
            )}
          </Card>

          <Card title="Recent expenses" titleId="recent-expenses" bodyClassName="px-2 pb-2 sm:px-3">
            {recentExpenses.length > 0 ? (
              <ActivityList items={recentExpenses} userId={user.id} now={now} showGroup />
            ) : (
              <p className="px-2 pb-2 text-sm text-text-secondary">No expenses yet.</p>
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {breakdownGroups(groups).map(([currency, list]) => (
            <CategoryBreakdown
              key={currency}
              rows={categoryBreakdown(list)}
              currency={currency}
              title={breakdownGroups(groups).length > 1 ? `Spending by category (${currency})` : "Spending by category"}
              titleId={`breakdown-${currency}`}
            />
          ))}
          <Card title="Recent payments" titleId="recent-payments" bodyClassName="px-2 pb-2 sm:px-3">
            {recentPayments.length > 0 ? (
              <ActivityList items={recentPayments} userId={user.id} now={now} showGroup compact />
            ) : (
              <p className="px-2 pb-2 text-sm text-text-secondary">Recorded payments between members show up here.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/** One line per currency. Most people's groups share a currency, so usually one line. */
function PerCurrency({
  totals,
  pick,
  variant = "plain",
}: {
  totals: CurrencyTotals[];
  pick: (totals: CurrencyTotals) => number;
  variant?: "plain" | "balance";
}) {
  if (totals.length === 0) return <span className="text-text-secondary">-</span>;
  return (
    <ul>
      {totals.map((t) => (
        <li key={t.currency}>
          <Amount minor={pick(t)} currency={t.currency} variant={variant} />
        </li>
      ))}
    </ul>
  );
}

function peopleNote(totals: CurrencyTotals[], key: "oweToCount" | "owedByCount", preposition: string) {
  const count = totals.reduce((sum, t) => sum + t[key], 0);
  if (count === 0) return key === "oweToCount" ? "You're all caught up" : "Nobody owes you right now";
  return `${preposition} ${count} ${count === 1 ? "person" : "people"}`;
}

/** Groups by currency, most-used currency first, for per-currency breakdowns. */
function breakdownGroups(groups: Group[]): Array<[string, Group[]]> {
  const map = new Map<string, Group[]>();
  for (const group of groups) map.set(group.currency, [...(map.get(group.currency) ?? []), group]);
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

function NoGroups() {
  return (
    <section
      aria-labelledby="no-groups-heading"
      className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-border px-6 py-16 text-center"
    >
      <Users aria-hidden="true" className="size-6 text-text-tertiary" />
      <h2 id="no-groups-heading" className="mt-3 text-lg font-semibold">
        Start your first group
      </h2>
      <p className="mt-1 max-w-sm text-sm text-text-secondary">
        A group is anyone you share costs with: a trip, a flat, a weekly lunch. Create one, or look around with five
        example groups first.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/groups/new" className={buttonStyles()}>
          <Plus aria-hidden="true" />
          New group
        </Link>
        <AddExampleGroupsButton />
      </div>
    </section>
  );
}
