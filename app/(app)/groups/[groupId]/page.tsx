import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { HandCoins, Plus, Receipt, Scale, SearchX, Settings, UserPlus, Wallet } from "lucide-react";
import { ActivityFilters } from "@/components/dashboard/activity-filters";
import { ActivityList } from "@/components/dashboard/activity-list";
import { CategoryBreakdown, MemberBalances } from "@/components/dashboard/balance-cards";
import { Card, StatCard } from "@/components/dashboard/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { DashboardSkeleton } from "@/components/dashboard/skeletons";
import { Amount } from "@/components/ui/amount";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { CurrencyCode } from "@/components/ui/currency-code";
import { SettleUp } from "@/components/settlements/settle-up";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/data/auth";
import { getExchangeRates } from "@/lib/data/rates";
import { getNow } from "@/lib/data/time";
import { isSettled, summarizeGroup } from "@/lib/domain/balances";
import {
  activeMembers,
  activityFeed,
  categoryBreakdown,
  groupSuggestions,
  memberBalances,
  yourPosition,
} from "@/lib/domain/dashboard";
import { groupCategories } from "@/lib/domain/categories";
import { utcToday } from "@/lib/domain/expense-input";
import {
  applyFilter,
  describeFilter,
  filterChips,
  filterQuery,
  isFiltering,
  monthPresets,
  parseFilter,
  type SearchParams,
} from "@/lib/domain/filters";
import type { Group } from "@/lib/domain/types";
import { findGroup, loadGroup, placeholderParams } from "./load-group";

export const generateStaticParams = placeholderParams;

// The page streams at request time anyway, so the title can wait on the group.
export async function generateMetadata({ params }: PageProps<"/groups/[groupId]">): Promise<Metadata> {
  const group = await findGroup(params);
  return { title: group?.name ?? "Group not found" };
}

export default function GroupPage({ params, searchParams }: PageProps<"/groups/[groupId]">) {
  return (
    <Suspense fallback={<GroupSkeleton />}>
      <GroupDashboard params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function GroupDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const group = await loadGroup(params);
  const [user, now, rates, query] = await Promise.all([requireUser(), getNow(), getExchangeRates(), searchParams]);

  // Filters narrow the activity and the category breakdown; balances and settle-up always cover the whole group.
  const filter = parseFilter(query, group);
  const filtering = isFiltering(filter);
  const filtered = applyFilter(group, filter);
  const groupHref = `/groups/${group.id}`;

  const members = activeMembers(group);
  const summary = summarizeGroup(group);
  const you = yourPosition(group, user.id);
  const suggestions = groupSuggestions(group, user.id);
  const feed = activityFeed([filtered]);
  const settingsHref = `/groups/${group.id}/settings`;
  const addHref = `/groups/${group.id}/expenses/new`;

  return (
    <>
      <PageHeader
        title={group.name}
        description={group.description || undefined}
        meta={
          <>
            <span className="flex items-center gap-2">
              <AvatarStack members={members.slice(0, 6)} size="sm" />
              {members.length} {members.length === 1 ? "member" : "members"}
            </span>
            <Badge>
              <CurrencyCode code={group.currency} />
            </Badge>
            {summary.allSettled && group.expenses.length > 0 && <Badge tone="owed">Settled</Badge>}
          </>
        }
        actions={
          <>
            <Link href={settingsHref} className={buttonStyles({ variant: "secondary" })}>
              <Settings aria-hidden="true" />
              Settings
            </Link>
            {/* The most-used action: in the header on wide screens, floating within thumb reach below that. */}
            {/* A wrapper carries the visibility: cn() doesn't merge, so `hidden` can't beat the button's inline-flex. */}
            <div className="hidden lg:block">
              <Link href={addHref} className={buttonStyles()}>
                <Plus aria-hidden="true" />
                Add expense
              </Link>
            </div>
            <Link
              href={addHref}
              className={buttonStyles({
                className:
                  "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 h-12 rounded-full px-5 shadow-lg pointer-coarse:h-12 lg:hidden",
              })}
            >
              <Plus aria-hidden="true" />
              Add expense
            </Link>
          </>
        }
      />

      <div className="mt-6">
        <h2 className="sr-only">Your totals</h2>
        <div className="grid gap-3 min-[25rem]:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Scale}
            label="Your balance"
            tone="accent"
            footnote={!you ? "You're not a member" : balanceNote(you.balance)}
          >
            {!you || isSettled(you.balance) ? (
              <span>Settled</span>
            ) : (
              <Amount minor={you.balance} currency={group.currency} variant="balance" />
            )}
          </StatCard>
          <StatCard icon={Wallet} label="You paid" footnote="For the whole group">
            <Amount minor={you?.paid ?? 0} currency={group.currency} />
          </StatCard>
          <StatCard icon={Receipt} label="Your share" footnote="Of all expenses">
            <Amount minor={you?.share ?? 0} currency={group.currency} />
          </StatCard>
          <StatCard icon={HandCoins} label="Total spent" footnote={countNote(group)}>
            <Amount minor={summary.totalSpent} currency={group.currency} />
          </StatCard>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_var(--detail-pane-width)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card
              id="settle-up"
              title="Settle up"
              titleId="settle-up-heading"
              description={
                suggestions.length > 0 ? "The fewest payments that bring everyone back to zero." : undefined
              }
            >
              <SettleUp
                group={group}
                userId={user.id}
                rates={rates}
                now={now}
                today={utcToday(now)}
                headingId="settle-up-heading"
              />
            </Card>

          <Card title="Activity" titleId="activity" description="Expenses and payments, newest first." bodyClassName="px-3 pb-3 sm:px-4">
            {group.expenses.length + group.settlements.length > 0 && (
              <ActivityFilters
                basePath={groupHref}
                filter={filter}
                categories={groupCategories(group)}
                members={group.members.map((member) => ({
                  id: member.id,
                  label: member.userId === user.id ? "You" : member.removedAt ? `${member.name} (left)` : member.name,
                }))}
                presets={monthPresets(group)}
                chips={filterChips(group, filter, user.id)}
                shown={filtered.expenses.length}
                total={group.expenses.length}
                paymentsHidden={Boolean(filter.category) && group.settlements.length > 0}
              />
            )}
            {feed.length > 0 ? (
              <ActivityList items={feed} userId={user.id} now={now} editable focusAfterDeleteId="activity" />
            ) : filtering ? (
              <NoMatches clearHref={groupHref} />
            ) : (
              <NoActivity settingsHref={settingsHref} addHref={addHref} soloGroup={members.length < 2} />
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <MemberBalances
            rows={memberBalances(group)}
            currency={group.currency}
            userId={user.id}
            manageHref={`${settingsHref}#members`}
          />
          <CategoryBreakdown
            rows={categoryBreakdown([filtered])}
            currency={group.currency}
            titleId="breakdown"
            filteredBy={filtering ? describeFilter(group, filter, user.id) : undefined}
            hrefFor={(category) =>
              `${groupHref}${filterQuery({ ...filter, category: category === filter.category ? null : category })}`
            }
            selected={filter.category}
          />
        </div>
      </div>
      {/* Room for the floating Add expense button, so it never covers the last row. */}
      <div aria-hidden="true" className="h-16 lg:hidden" />
    </>
  );
}

function balanceNote(balance: number) {
  if (isSettled(balance)) return "You're all square";
  return balance > 0 ? "You're owed overall" : "You owe overall";
}

function countNote(group: Group) {
  const expenses = `${group.expenses.length} ${group.expenses.length === 1 ? "expense" : "expenses"}`;
  if (group.settlements.length === 0) return expenses;
  return `${expenses}, ${group.settlements.length} ${group.settlements.length === 1 ? "payment" : "payments"}`;
}

function NoMatches({ clearHref }: { clearHref: string }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <SearchX aria-hidden="true" className="size-6 text-text-tertiary" />
      <p className="mt-3 font-semibold">Nothing matches these filters</p>
      <p className="mt-1 max-w-sm text-sm text-text-secondary">Try a wider date range, or remove a filter.</p>
      <Link href={clearHref} scroll={false} className={buttonStyles({ variant: "secondary", className: "mt-4" })}>
        Clear filters
      </Link>
    </div>
  );
}

function NoActivity({
  settingsHref,
  addHref,
  soloGroup,
}: {
  settingsHref: string;
  addHref: string;
  soloGroup: boolean;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <Receipt aria-hidden="true" className="size-6 text-text-tertiary" />
      <p className="mt-3 font-semibold">No expenses yet</p>
      <p className="mt-1 max-w-sm text-sm text-text-secondary">
        {soloGroup
          ? "Add the people you share costs with, then expenses and balances show up here."
          : "Expenses and payments show up here as soon as someone adds one."}
      </p>
      {soloGroup ? (
        <Link href={`${settingsHref}#members`} className={buttonStyles({ variant: "secondary", className: "mt-4" })}>
          <UserPlus aria-hidden="true" />
          Add members
        </Link>
      ) : (
        <Link href={addHref} className={buttonStyles({ className: "mt-4" })}>
          <Plus aria-hidden="true" />
          Add the first expense
        </Link>
      )}
    </div>
  );
}

function GroupSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading group">
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="mt-2 h-5 w-96 max-w-full" />
      <Skeleton className="mt-3 h-7 w-72 max-w-full" />
      <DashboardSkeleton label="Loading group dashboard" />
    </div>
  );
}
