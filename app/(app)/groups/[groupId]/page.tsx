import { Suspense } from "react";
import type { Metadata } from "next";
import { GroupDashboard, GroupSkeleton } from "@/components/dashboard/group-dashboard";
import { SettleUp } from "@/components/settlements/settle-up";
import { requireUser } from "@/lib/data/auth";
import { getExchangeRates } from "@/lib/data/rates";
import { getNow } from "@/lib/data/time";
import { utcToday } from "@/lib/domain/expense-input";
import type { SearchParams } from "@/lib/domain/filters";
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
      <GroupContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function GroupContent({
  params,
  searchParams,
}: {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const group = await loadGroup(params);
  const [user, now, rates, query] = await Promise.all([requireUser(), getNow(), getExchangeRates(), searchParams]);
  const basePath = `/groups/${group.id}`;

  return (
    <GroupDashboard
      group={group}
      userId={user.id}
      now={now}
      query={query}
      basePath={basePath}
      addHref={`${basePath}/expenses/new`}
      settingsHref={`${basePath}/settings`}
      editable
      settleUp={
        <SettleUp
          group={group}
          userId={user.id}
          rates={rates}
          now={now}
          today={utcToday(now)}
          headingId="settle-up-heading"
        />
      }
    />
  );
}
