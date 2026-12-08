import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { listGroups } from "@/lib/data/groups";
import { AddExampleGroupsButton } from "./add-example-groups-button";

export const metadata: Metadata = { title: "Groups" };

export default function GroupsPage() {
  return (
    <div className="mx-auto max-w-content">
      <h1 className="text-2xl font-extrabold tracking-tight">Groups</h1>
      <p className="mt-1 text-text-secondary">Everyone you split costs with, in one place.</p>

      <Suspense fallback={<GroupListSkeleton />}>
        <GroupList />
      </Suspense>
    </div>
  );
}

async function GroupList() {
  const groups = await listGroups();
  if (groups.length === 0) return <EmptyState />;

  return (
    <ul className="mt-8 divide-y divide-border-subtle overflow-hidden rounded-lg border border-border bg-surface">
      {groups.map((group) => (
        <li key={group.id}>
          <Link
            href={`/groups/${group.id}`}
            className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-bg-tertiary sm:px-5"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{group.name}</p>
              {group.description && (
                <p className="mt-0.5 truncate text-sm text-text-secondary">{group.description}</p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-text-secondary">
                <AvatarStack members={group.members} size="sm" />
                <span>
                  {group.members.length} {group.members.length === 1 ? "member" : "members"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="figures">
                  {group.expenseCount} {group.expenseCount === 1 ? "expense" : "expenses"}
                </span>
                <Badge>{group.currency}</Badge>
              </div>
            </div>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-text-tertiary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Creating groups arrives in Phase 4. Until then, a new account can load the
// sample groups to explore.
function EmptyState() {
  return (
    <section
      aria-labelledby="no-groups-heading"
      className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-border px-6 py-16 text-center"
    >
      <Users aria-hidden="true" className="size-6 text-text-tertiary" />
      <h2 id="no-groups-heading" className="mt-3 font-semibold">
        No groups yet
      </h2>
      <p className="mt-1 max-w-sm text-sm text-text-secondary">
        Groups you create or join will show up here. Want to look around first? Add five example groups with real-looking
        expenses.
      </p>
      <AddExampleGroupsButton />
    </section>
  );
}

function GroupListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading groups" className="mt-8 flex flex-col gap-px overflow-hidden rounded-lg border border-border">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-surface px-5 py-4">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-2 h-4 w-72 max-w-full" />
          <Skeleton className="mt-3 h-6 w-40" />
        </div>
      ))}
    </div>
  );
}
