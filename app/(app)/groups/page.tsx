import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { OverviewDashboard } from "@/components/dashboard/overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { DashboardSkeleton } from "@/components/dashboard/skeletons";
import { buttonStyles } from "@/components/ui/button";
import { requireUser } from "@/lib/data/auth";
import { getGroups } from "@/lib/data/groups";
import { getNow } from "@/lib/data/time";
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
  return (
    <OverviewDashboard
      groups={groups}
      userId={user.id}
      now={now}
      groupHref={(id) => `/groups/${id}`}
      newGroupHref="/groups/new"
    />
  );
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
