import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  HandCoins,
  Layers,
  ReceiptText,
  Scale,
  SlidersHorizontal,
  TriangleAlert,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/dashboard/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { PanelSkeleton } from "@/components/dashboard/skeletons";
import { AddMemberButton, DeleteGroup, DetailsForm, MemberList } from "@/components/groups/group-settings";
import { Amount } from "@/components/ui/amount";
import { buttonStyles } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/data/auth";
import { computeBalances, isSettled, summarizeGroup } from "@/lib/domain/balances";
import { activeMembers, yourPosition } from "@/lib/domain/dashboard";
import { MAX_MEMBERS } from "@/lib/domain/group-input";
import type { Group } from "@/lib/domain/types";
import { formatShortDate } from "@/lib/format/date";
import { currencyName } from "@/lib/money/currencies";
import { findGroup, loadGroup, placeholderParams } from "../load-group";

export const generateStaticParams = placeholderParams;

export async function generateMetadata({ params }: PageProps<"/groups/[groupId]/settings">): Promise<Metadata> {
  const group = await findGroup(params);
  return { title: group ? `Settings · ${group.name}` : "Group not found" };
}

export default function GroupSettingsPage({ params }: PageProps<"/groups/[groupId]/settings">) {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <Settings params={params} />
    </Suspense>
  );
}

async function Settings({ params }: { params: Promise<{ groupId: string }> }) {
  const group = await loadGroup(params);
  const user = await requireUser();
  const balances = computeBalances(group);
  const members = activeMembers(group);
  const full = members.length >= MAX_MEMBERS;
  const blocked = deleteBlocked(group, user.id);

  return (
    <>
      <Link
        href={`/groups/${group.id}`}
        className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-text-secondary hover:text-text-primary pointer-coarse:min-h-11"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {group.name}
      </Link>
      <PageHeader title="Group settings" description="Details, members, and deleting the group." />

      {/*
        One column on small screens, in reading order. From xl, details sit on the
        left with a rail of summary, quick actions and danger zone on the right,
        and members span the full width below. The last row takes any spare
        height, and both the details and the danger zone stretch, so the two
        columns end level. The rail's cards sit closer together (gap-y-3) so it
        stays about as tall as the form; members keep the usual 1.5rem above.
      */}
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(var(--detail-pane-width),1fr)] xl:grid-rows-[auto_auto_1fr_auto] xl:gap-y-3">
        <Card
          title="Details"
          titleId="details"
          icon={SlidersHorizontal}
          description="The group's name, description and currency."
          className="xl:col-start-1 xl:row-span-3 xl:row-start-1 xl:self-stretch"
        >
          <DetailsForm
            groupId={group.id}
            name={group.name}
            description={group.description ?? ""}
            currency={group.currency}
            currencyLocked={group.expenses.length > 0 || group.settlements.length > 0}
          />
        </Card>

        <GroupSummary group={group} userId={user.id} memberCount={members.length} />

        <Card title="Quick actions" titleId="quick-actions" icon={Zap} iconStyle="plain" className="xl:col-start-2 xl:row-start-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <AddMemberButton groupId={group.id} full={full} className="w-full" />
            <Link href={`/groups/${group.id}#settle-up`} className={buttonStyles({ variant: "secondary", className: "w-full" })}>
              <HandCoins aria-hidden="true" />
              Settle up
            </Link>
          </div>
        </Card>

        <Card
          id="members"
          title="Members"
          titleId="members-heading"
          icon={Users}
          description={`${members.length} of up to ${MAX_MEMBERS}. Balances are in ${group.currency}.`}
          toolbar={<AddMemberButton groupId={group.id} full={full} variant="primary" />}
          className="xl:col-span-2 xl:row-start-4 xl:mt-3"
        >
          <MemberList
            groupId={group.id}
            currency={group.currency}
            headingId="members-heading"
            members={members.map((member) => ({
              id: member.id,
              name: member.name,
              email: member.email ?? null,
              avatarColor: member.avatarColor,
              balance: balances.get(member.id) ?? 0,
              isYou: member.userId === user.id,
              hasAccount: Boolean(member.userId),
            }))}
          />
        </Card>

        {/* Last in the page's reading order on every screen size; shown in the rail from xl. */}
        <Card
          title="Danger zone"
          titleId="danger-zone"
          icon={TriangleAlert}
          iconTone="error"
          iconStyle="plain"
          description={blocked ?? "Deleting the group removes its expenses and payments for everyone. This can't be undone."}
          toolbar={
            <DeleteGroup
              groupId={group.id}
              groupName={group.name}
              disabled={Boolean(blocked)}
              describedBy="danger-zone-description"
            />
          }
          className="border-error xl:col-start-2 xl:row-start-3 xl:flex xl:flex-col xl:justify-center xl:self-stretch"
        />
      </div>
    </>
  );
}

function GroupSummary({ group, userId, memberCount }: { group: Group; userId: string; memberCount: number }) {
  const summary = summarizeGroup(group);
  const you = yourPosition(group, userId);
  return (
    <Card
      title="Group summary"
      titleId="group-summary"
      icon={Layers}
      description={`A quick overview of ${group.name}.`}
      className="xl:col-start-2 xl:row-start-1"
    >
      {/* Figures never truncate: each tile is at least as wide as its figure, and they wrap when the rail is narrow. */}
      <dl className="flex flex-wrap gap-3">
        <SummaryTile icon={Users} label="Members">
          <span className="figures">{memberCount}</span>
        </SummaryTile>
        <SummaryTile icon={ReceiptText} label="Total spent">
          <Amount minor={summary.totalSpent} currency={group.currency} />
        </SummaryTile>
        <SummaryTile icon={Scale} label="Your balance">
          {you ? <Amount minor={you.balance} currency={group.currency} variant="balance" /> : "—"}
        </SummaryTile>
      </dl>
      <dl className="mt-3 divide-y divide-border-subtle text-sm">
        <SummaryRow icon={Wallet} label="Currency">
          {group.currency} · {currencyName(group.currency)}
        </SummaryRow>
        <SummaryRow icon={CalendarDays} label="Created">
          <span className="figures">{formatShortDate(group.createdAt)}</span>
        </SummaryRow>
      </dl>
    </Card>
  );
}

function SummaryTile({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    // A <dl> group holds only <dt> and <dd>, so the icon lives in the <dt>, placed against the tile.
    <div className="relative flex min-w-fit flex-1 basis-32 flex-col rounded-md border border-border-subtle py-2.5 pr-3 pl-14">
      {/* The label comes first for screen readers ("Members, 4") and shows under the figure. */}
      <dt className="order-2 text-xs text-text-secondary">
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-3 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-accent-subtle text-accent"
        >
          <Icon className="size-4" />
        </span>
        {label}
      </dt>
      <dd className="order-1 text-base font-bold">{children}</dd>
    </div>
  );
}

function SummaryRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
      <dt className="flex items-center gap-2 text-text-secondary">
        <Icon aria-hidden="true" className="size-4" />
        {label}
      </dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

function deleteBlocked(group: Group, userId: string): string | null {
  if (group.createdBy !== userId) return "Only the person who created this group can delete it.";
  if (![...computeBalances(group).values()].every(isSettled)) {
    return "Settle every balance first, so nobody loses track of a debt.";
  }
  return null;
}

function SettingsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading settings">
      <Skeleton className="mb-4 h-5 w-32" />
      <Skeleton className="h-8 w-56" />
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(var(--detail-pane-width),1fr)]">
        <PanelSkeleton rows={4} />
        <PanelSkeleton rows={3} />
      </div>
      <div className="mt-6">
        <PanelSkeleton rows={5} />
      </div>
    </div>
  );
}
