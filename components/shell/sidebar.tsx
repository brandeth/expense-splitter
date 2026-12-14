import { Suspense } from "react";
import Link from "next/link";
import { LayoutGrid, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { requireUser } from "@/lib/data/auth";
import { getGroups } from "@/lib/data/groups";
import { isSettled } from "@/lib/domain/balances";
import { groupCard } from "@/lib/domain/dashboard";
import { formatMoney, formatMoneySpoken } from "@/lib/money/format";
import { Brand } from "./brand";
import { NavLink, navLinkStyles } from "./nav-link";
import { UserMenu } from "./user-menu";

export type NavGroup = {
  id: string;
  name: string;
  currency: string;
  /** Your balance in the group; null when you aren't a member. */
  balance: number | null;
};

/**
 * Sidebar contents: brand, group navigation, account and theme toggle.
 * Rendered in the desktop sidebar and inside the mobile drawer. The groups and
 * user are per-session reads (deduplicated per request), so each streams in
 * behind its own Suspense boundary.
 */
export function SidebarContent({ navId }: { navId: string }) {
  return (
    <SidebarFrame
      navId={navId}
      brandHref="/groups"
      groups={
        <Suspense fallback={<GroupLinksSkeleton />}>
          <GroupNav />
        </Suspense>
      }
      account={
        <Suspense fallback={<Skeleton className="h-10 w-full" />}>
          <UserMenu id={`${navId}-account`} />
        </Suspense>
      }
    />
  );
}

/** The sidebar's layout, shared with the read-only preview's sidebar. */
export function SidebarFrame({
  navId,
  brandHref,
  groups,
  account,
}: {
  navId: string;
  brandHref: string;
  groups: React.ReactNode;
  account: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-5 pb-4">
        <Brand href={brandHref} />
      </div>

      <nav aria-labelledby={navId} className="flex-1 overflow-y-auto px-2 pb-4">
        <h2 id={navId} className="px-3 pt-2 pb-2 text-xs font-semibold tracking-wider text-text-tertiary uppercase">
          Groups
        </h2>
        {groups}
      </nav>

      <div className="flex flex-col gap-4 border-t border-border-subtle px-4 py-4">
        {account}
        <ThemeToggle />
      </div>
    </div>
  );
}

async function GroupNav() {
  const [groups, user] = await Promise.all([getGroups(), requireUser()]);
  const list: NavGroup[] = groups.map((group) => ({
    id: group.id,
    name: group.name,
    currency: group.currency,
    balance: groupCard(group, user.id).yourBalance,
  }));
  return <GroupNavList groups={list} overviewHref="/groups" groupHref={(id) => `/groups/${id}`} newGroupHref="/groups/new" />;
}

type LinkItem = (props: { href: string; exact?: boolean; children: React.ReactNode }) => React.ReactNode;

type GroupLinksProps = {
  groups: NavGroup[];
  overviewHref: string;
  groupHref: (groupId: string) => string;
  newGroupHref: string;
};

/** Overview, each group with your balance, and New group. */
export function GroupNavList(props: GroupLinksProps) {
  return (
    // NavLink reads the pathname, which suspends for routes not known at build time.
    <Suspense fallback={<GroupLinks {...props} Item={PlainLink} />}>
      <GroupLinks {...props} Item={NavLink} />
    </Suspense>
  );
}

function GroupLinks({ groups, overviewHref, groupHref, newGroupHref, Item }: GroupLinksProps & { Item: LinkItem }) {
  return (
    <ul className="flex flex-col gap-0.5">
      <li>
        <Item href={overviewHref} exact>
          <LayoutGrid aria-hidden="true" className="size-4 shrink-0 text-text-tertiary" />
          Overview
        </Item>
      </li>
      {groups.map((group) => (
        <li key={group.id}>
          <Item href={groupHref(group.id)}>
            <span className="min-w-0 flex-1 truncate">{group.name}</span>
            <NavBalance group={group} />
          </Item>
        </li>
      ))}
      <li>
        <Item href={newGroupHref} exact>
          <Plus aria-hidden="true" className="size-4 shrink-0 text-text-tertiary" />
          New group
        </Item>
      </li>
    </ul>
  );
}

/**
 * Your balance next to the group name. Owe/owed colors are under 4.5:1 for
 * small text on the sidebar background in light mode, so this stays neutral
 * and relies on the sign and the spoken label instead.
 */
function NavBalance({ group }: { group: NavGroup }) {
  if (group.balance === null) return null;
  if (isSettled(group.balance)) return <span className="shrink-0 text-xs text-text-secondary">Settled</span>;
  const owed = group.balance > 0;
  return (
    <span className="figures shrink-0 text-xs text-text-secondary">
      <span className="sr-only">{owed ? ", you're owed " : ", you owe "}</span>
      <span aria-hidden="true">{formatMoney(group.balance, group.currency, { signDisplay: "exceptZero" })}</span>
      <span className="sr-only">{formatMoneySpoken(Math.abs(group.balance), group.currency)}</span>
    </span>
  );
}

function GroupLinksSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading groups" className="flex flex-col gap-2 px-3 pt-1">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-5 w-full" />
      ))}
    </div>
  );
}

function PlainLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn(navLinkStyles)}>
      {children}
    </Link>
  );
}
