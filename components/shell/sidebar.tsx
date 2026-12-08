import { Suspense } from "react";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/cn";
import { Brand } from "./brand";
import { NavLink, navLinkStyles } from "./nav-link";

export type NavGroup = { id: string; name: string };

/**
 * Sidebar contents: brand, group navigation and theme toggle. Rendered in the
 * desktop sidebar and inside the mobile drawer.
 */
export function SidebarContent({ groups, navId }: { groups: NavGroup[]; navId: string }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-5 pb-4">
        <Brand href="/groups" />
      </div>

      <nav aria-labelledby={navId} className="flex-1 overflow-y-auto px-2 pb-4">
        <h2 id={navId} className="px-3 pt-2 pb-2 text-xs font-semibold tracking-wider text-text-tertiary uppercase">
          Groups
        </h2>
        {/* NavLink reads the pathname, which suspends for groups not known at build time. */}
        <Suspense fallback={<GroupLinks groups={groups} Item={PlainLink} />}>
          <GroupLinks groups={groups} Item={NavLink} />
        </Suspense>
      </nav>

      <div className="border-t border-border-subtle px-4 py-4">
        <ThemeToggle />
      </div>
    </div>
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

function PlainLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn(navLinkStyles)}>
      {children}
    </Link>
  );
}
