import { Suspense } from "react";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { listGroups } from "@/lib/data/groups";
import { Brand } from "./brand";
import { NavLink, navLinkStyles } from "./nav-link";
import { UserMenu } from "./user-menu";

type NavGroup = { id: string; name: string };

/**
 * Sidebar contents: brand, group navigation, account and theme toggle.
 * Rendered in the desktop sidebar and inside the mobile drawer. The groups and
 * user are per-session reads (deduplicated per request), so each streams in
 * behind its own Suspense boundary.
 */
export function SidebarContent({ navId }: { navId: string }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-5 pb-4">
        <Brand href="/groups" />
      </div>

      <nav aria-labelledby={navId} className="flex-1 overflow-y-auto px-2 pb-4">
        <h2 id={navId} className="px-3 pt-2 pb-2 text-xs font-semibold tracking-wider text-text-tertiary uppercase">
          Groups
        </h2>
        <Suspense fallback={<GroupLinksSkeleton />}>
          <GroupNav />
        </Suspense>
      </nav>

      <div className="flex flex-col gap-4 border-t border-border-subtle px-4 py-4">
        <Suspense fallback={<Skeleton className="h-10 w-full" />}>
          <UserMenu />
        </Suspense>
        <ThemeToggle />
      </div>
    </div>
  );
}

async function GroupNav() {
  const list = await listGroups();
  return (
    // NavLink reads the pathname, which suspends for routes not known at build time.
    <Suspense fallback={<GroupLinks groups={list} Item={PlainLink} />}>
      <GroupLinks groups={list} Item={NavLink} />
    </Suspense>
  );
}

type LinkItem = (props: { href: string; exact?: boolean; children: React.ReactNode }) => React.ReactNode;

function GroupLinks({ groups, Item }: { groups: NavGroup[]; Item: LinkItem }) {
  return (
    <ul className="flex flex-col gap-0.5">
      <li>
        <Item href="/groups" exact>
          <LayoutGrid aria-hidden="true" className="size-4 shrink-0 text-text-tertiary" />
          All groups
        </Item>
      </li>
      {groups.map((group) => (
        <li key={group.id}>
          <Item href={`/groups/${group.id}`}>
            <span className="truncate">{group.name}</span>
          </Item>
        </li>
      ))}
    </ul>
  );
}

function GroupLinksSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading groups" className="flex flex-col gap-2 px-3 pt-1">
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
