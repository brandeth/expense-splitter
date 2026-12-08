import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getGroup } from "@/lib/data/groups";

/**
 * Group ids are per-user database ids, so none are known at build time. Cache
 * Components needs at least one param to validate the route, so this
 * placeholder renders the not-found page; real ids render at request time.
 */
const PLACEHOLDER_ID = "__placeholder__";

export function generateStaticParams() {
  return [{ groupId: PLACEHOLDER_ID }];
}

// The page streams at request time anyway, so the title can wait on the group.
export async function generateMetadata({ params }: PageProps<"/groups/[groupId]">): Promise<Metadata> {
  const { groupId } = await params;
  const group = groupId === PLACEHOLDER_ID ? null : await getGroup(groupId);
  return { title: group?.name ?? "Group not found" };
}

export default function GroupPage({ params }: PageProps<"/groups/[groupId]">) {
  return (
    <Suspense fallback={<GroupHeaderSkeleton />}>
      <GroupHeader params={params} />
    </Suspense>
  );
}

async function GroupHeader({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  if (groupId === PLACEHOLDER_ID) notFound();
  const group = await getGroup(groupId);
  if (!group) notFound();

  return (
    <div>
      <header className="border-b border-border-subtle pb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">{group.name}</h1>
        {group.description && <p className="mt-1 text-text-secondary">{group.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-text-secondary">
          <span className="figures">
            {group.expenses.length} {group.expenses.length === 1 ? "expense" : "expenses"}
          </span>
          <span className="flex items-center gap-2">
            <AvatarStack members={group.members} />
            {group.members.length} {group.members.length === 1 ? "member" : "members"}
          </span>
          <Badge>{group.currency}</Badge>
        </div>
      </header>

      <section
        aria-labelledby="dashboard-placeholder"
        className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-border px-6 py-16 text-center"
      >
        <LayoutDashboard aria-hidden="true" className="size-6 text-text-tertiary" />
        <h2 id="dashboard-placeholder" className="mt-3 font-semibold">
          Dashboard coming soon
        </h2>
        <p className="mt-1 max-w-sm text-sm text-text-secondary">
          Balances, activity and settle-up suggestions for this group will appear here.
        </p>
      </section>
    </div>
  );
}

function GroupHeaderSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading group">
      <div className="border-b border-border-subtle pb-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-2 h-5 w-96 max-w-full" />
        <Skeleton className="mt-4 h-8 w-72 max-w-full" />
      </div>
    </div>
  );
}
