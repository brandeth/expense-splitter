import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { HandCoins, Receipt, Scale, Settings, UserPlus, Wallet } from "lucide-react";
import { ActivityList } from "@/components/dashboard/activity-list";
import { AllSettled, CategoryBreakdown, MemberBalances, SuggestionList } from "@/components/dashboard/balance-cards";
import { Card, StatCard } from "@/components/dashboard/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { DashboardSkeleton } from "@/components/dashboard/skeletons";
import { Amount } from "@/components/ui/amount";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { CurrencyCode } from "@/components/ui/currency-code";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/data/auth";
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
import type { Group } from "@/lib/domain/types";
import { findGroup, loadGroup, placeholderParams } from "./load-group";

export const generateStaticParams = placeholderParams;

// The page streams at request time anyway, so the title can wait on the group.
export async function generateMetadata({ params }: PageProps<"/groups/[groupId]">): Promise<Metadata> {
  const group = await findGroup(params);
  return { title: group?.name ?? "Group not found" };
}

export default function GroupPage({ params }: PageProps<"/groups/[groupId]">) {
  return (
    <Suspense fallback={<GroupSkeleton />}>
      <GroupDashboard params={params} />
    </Suspense>
  );
}

async function GroupDashboard({ params }: { params: Promise<{ groupId: string }> }) {
  const group = await loadGroup(params);
  const [user, now] = await Promise.all([requireUser(), getNow()]);

  const members = activeMembers(group);
  const summary = summarizeGroup(group);
  const you = yourPosition(group, user.id);
  const suggestions = groupSuggestions(group, user.id);
  const feed = activityFeed([group]);
  const settingsHref = `/groups/${group.id}/settings`;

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
          <Link href={settingsHref} className={buttonStyles({ variant: "secondary" })}>
            <Settings aria-hidden="true" />
            Settings
          </Link>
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
              {suggestions.length > 0 ? (
                <SuggestionList suggestions={suggestions} />
              ) : (
                <AllSettled
                  message={
                    group.expenses.length === 0
                      ? "Nothing to settle until someone adds an expense."
                      : "Every balance in this group is at zero."
                  }
                />
              )}
            </Card>

          <Card title="Activity" titleId="activity" description="Expenses and payments, newest first." bodyClassName="px-2 pb-2 sm:px-3">
            {feed.length > 0 ? (
              <ActivityList items={feed} userId={user.id} now={now} />
            ) : (
              <NoActivity settingsHref={settingsHref} soloGroup={members.length < 2} />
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
          <CategoryBreakdown rows={categoryBreakdown([group])} currency={group.currency} titleId="breakdown" />
        </div>
      </div>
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

function NoActivity({ settingsHref, soloGroup }: { settingsHref: string; soloGroup: boolean }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <Receipt aria-hidden="true" className="size-6 text-text-tertiary" />
      <p className="mt-3 font-semibold">No expenses yet</p>
      <p className="mt-1 max-w-sm text-sm text-text-secondary">
        {soloGroup
          ? "Add the people you share costs with, then expenses and balances show up here."
          : "Expenses and payments show up here as soon as someone adds one."}
      </p>
      {soloGroup && (
        <Link href={`${settingsHref}#members`} className={buttonStyles({ variant: "secondary", className: "mt-4" })}>
          <UserPlus aria-hidden="true" />
          Add members
        </Link>
      )}
    </div>
  );
}

function GroupSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading group">
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="mt-2 h-5 w-96 max-w-full" />
      <Skeleton className="mt-3 h-7 w-72 max-w-full" />
      <DashboardSkeleton label="Loading group dashboard" />
    </div>
  );
}
