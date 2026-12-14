import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AllSettled, SuggestionList } from "@/components/dashboard/balance-cards";
import { GroupDashboard, GroupSkeleton } from "@/components/dashboard/group-dashboard";
import { groupSuggestions } from "@/lib/domain/dashboard";
import { demoGroupHref } from "@/lib/domain/demo-groups";
import type { SearchParams } from "@/lib/domain/filters";
import { settlementTotals } from "@/lib/domain/settlement-input";
import type { Group } from "@/lib/domain/types";
import { PREVIEW_NOW, PREVIEW_USER_ID, previewGroup, previewGroups, previewHref, previewKey } from "@/lib/preview";

export function generateStaticParams() {
  return previewGroups().map((group) => ({ group: previewKey(group) }));
}

export async function generateMetadata({ params }: PageProps<"/demo/[group]">): Promise<Metadata> {
  const { group } = await params;
  return { title: previewGroup(group)?.name ?? "Group not found" };
}

export default function DemoGroupPage({ params, searchParams }: PageProps<"/demo/[group]">) {
  return (
    // The filters live in the URL, so the dashboard renders at request time.
    <Suspense fallback={<GroupSkeleton />}>
      <DemoGroup params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DemoGroup({
  params,
  searchParams,
}: {
  params: Promise<{ group: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ group: key }, query] = await Promise.all([params, searchParams]);
  const group = previewGroup(key);
  if (!group) notFound();

  return (
    <GroupDashboard
      group={group}
      userId={PREVIEW_USER_ID}
      now={PREVIEW_NOW}
      query={query}
      basePath={previewHref(group)}
      // The full demo opens in this same group.
      addHref={demoGroupHref(previewKey(group))}
      editable={false}
      settleUp={<PreviewSettleUp group={group} />}
    />
  );
}

/** The suggestions without "Record": recording a payment needs the full demo. */
function PreviewSettleUp({ group }: { group: Group }) {
  const suggestions = groupSuggestions(group, PREVIEW_USER_ID);
  if (suggestions.length > 0) return <SuggestionList suggestions={suggestions} />;
  return (
    <AllSettled
      message={`Everyone in ${group.name} is back to zero.`}
      payments={{ ...settlementTotals(group), currency: group.currency }}
    />
  );
}
