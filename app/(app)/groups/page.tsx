import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getSampleGroups } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Groups" };

export default function GroupsPage() {
  const groups = getSampleGroups();

  return (
    <div className="mx-auto max-w-content">
      <h1 className="text-2xl font-extrabold tracking-tight">Groups</h1>
      <p className="mt-1 text-text-secondary">Everyone you split costs with, in one place.</p>

      <ul className="mt-8 divide-y divide-border-subtle overflow-hidden rounded-lg border border-border bg-surface">
        {groups.map((group) => (
          <li key={group.id}>
            <Link
              href={`/groups/${group.id}`}
              className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-bg-tertiary sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{group.name}</p>
                <p className="mt-0.5 truncate text-sm text-text-secondary">{group.description}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-text-secondary">
                  <AvatarStack members={group.members} size="sm" />
                  <span>{group.members.length} members</span>
                  <span aria-hidden="true">·</span>
                  <span className="figures">{group.expenses.length} expenses</span>
                  <Badge>{group.currency}</Badge>
                </div>
              </div>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-text-tertiary" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
