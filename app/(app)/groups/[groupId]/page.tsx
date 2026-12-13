import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CircleDollarSign, Handshake, Plus, Receipt, SearchX, Settings, UserPlus } from "lucide-react";
import { ActivityFilters } from "@/components/dashboard/activity-filters";
import { ActivityList } from "@/components/dashboard/activity-list";
import { CategoryBreakdown, GroupBalanceCard, MemberBalances } from "@/components/dashboard/balance-cards";
import { Card } from "@/components/dashboard/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { PanelSkeleton } from "@/components/dashboard/skeletons";
import { Amount } from "@/components/ui/amount";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonStyles, iconButtonStyles } from "@/components/ui/button";
import { CurrencyCode } from "@/components/ui/currency-code";
import { SettleUp } from "@/components/settlements/settle-up";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/data/auth";
import { getExchangeRates } from "@/lib/data/rates";
import { getNow } from "@/lib/data/time";
import { summarizeGroup } from "@/lib/domain/balances";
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
            {group.expenses.length > 0 && (
              <>
                <span className="flex items-center gap-1.5">
                  <CircleDollarSign aria-hidden="true" className="size-4 text-text-tertiary" />
                  <Amount minor={summary.totalSpent} currency={group.currency} className="font-semibold text-text-primary" />
                  total spent
                </span>
                <span className="figures">{countNote(group)}</span>
              </>
            )}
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
            {suggestions.length > 0 && (
              <a href="#settle-up" className={buttonStyles({ variant: "secondary" })}>
                <Handshake aria-hidden="true" />
                Settle up
              </a>
            )}
            {/* The most-used action: in the header on wide screens, floating within thumb reach below that. */}
            {/* A wrapper carries the visibility: cn() doesn't merge, so `hidden` can't beat the button's inline-flex. */}
            <div className="hidden lg:block">
              <Link href={addHref} className={buttonStyles()}>
                <Plus aria-hidden="true" />
                Add expense
              </Link>
            </div>
            <Link
              href={settingsHref}
              aria-label="Group settings"
              title="Group settings"
              className={iconButtonStyles({ variant: "secondary", size: "md" })}
            >
              <Settings aria-hidden="true" />
            </Link>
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

      {/* One grid. The DOM order is the phone order: your balance, settle up, activity, member
          balances, categories. From xl, Activity is placed in the wide first column (placed, not
          reordered) and the rest stack in the side column; the last row absorbs Activity's height,
          so the side cards stay together at the top. */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_var(--detail-pane-width)] xl:grid-rows-[auto_auto_auto_1fr] xl:items-start">
        <div className="min-w-0 xl:col-start-2">
          <GroupBalanceCard position={you} currency={group.currency} />
        </div>

        <Card
          id="settle-up"
          title="Settle up"
          titleId="settle-up-heading"
          description={suggestions.length > 0 ? "The fewest payments that bring everyone back to zero." : undefined}
          className="min-w-0 xl:col-start-2"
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

        <Card
          title="Activity"
          titleId="activity"
          toolbar={
            group.expenses.length + group.settlements.length > 0 ? (
              <p className="figures text-xs text-text-secondary">{activityCount(group)}</p>
            ) : undefined
          }
          className="min-w-0 xl:col-start-1 xl:row-span-4 xl:row-start-1"
          bodyClassName="px-3 pb-3 sm:px-4"
        >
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

        <div className="min-w-0 xl:col-start-2">
          <MemberBalances
            rows={memberBalances(group)}
            currency={group.currency}
            userId={user.id}
            manageHref={`${settingsHref}#members`}
          />
        </div>
        <div className="min-w-0 xl:col-start-2">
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

const plural = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`;

/** "13 expenses", for the header. */
function countNote(group: Group) {
  return plural(group.expenses.length, "expense");
}

/** "13 expenses · 2 payments", beside the Activity heading. */
function activityCount(group: Group) {
  const expenses = plural(group.expenses.length, "expense");
  return group.settlements.length === 0 ? expenses : `${expenses} · ${plural(group.settlements.length, "payment")}`;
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

/** Mirrors the dashboard's grid, card for card, so nothing jumps when it arrives. */
function GroupSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading group">
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="mt-2 h-5 w-96 max-w-full" />
      <Skeleton className="mt-3 h-7 w-md max-w-full" />
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_var(--detail-pane-width)] xl:grid-rows-[auto_auto_auto_1fr] xl:items-start">
        <div className="rounded-lg border border-border bg-surface p-4 sm:p-5 xl:col-start-2">
          <div className="flex gap-4">
            <Skeleton className="size-10 shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-1.5 h-9 w-36" />
              <Skeleton className="mt-1.5 h-3 w-40" />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border-subtle pt-4">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
        <div className="xl:col-start-2">
          <PanelSkeleton rows={3} />
        </div>
        <div className="xl:col-start-1 xl:row-span-4 xl:row-start-1">
          <PanelSkeleton rows={8} />
        </div>
        <div className="xl:col-start-2">
          <PanelSkeleton rows={4} />
        </div>
        <div className="xl:col-start-2">
          <PanelSkeleton rows={4} />
        </div>
      </div>
    </div>
  );
}
