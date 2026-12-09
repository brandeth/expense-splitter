import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { PanelSkeleton } from "@/components/dashboard/skeletons";
import { CurrencyCode } from "@/components/ui/currency-code";
import { Skeleton } from "@/components/ui/skeleton";
import type { Group } from "@/lib/domain/types";

/** Back to the group, then the page title, for the new and edit expense pages. */
export function ExpensePageHeader({ group, title }: { group: Group; title: string }) {
  return (
    <>
      <Link
        href={`/groups/${group.id}`}
        className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-text-secondary hover:text-text-primary pointer-coarse:min-h-11"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {group.name}
      </Link>
      <PageHeader title={title} />
      <p className="mt-1 text-text-secondary">
        Balances in this group are kept in <CurrencyCode code={group.currency} />.
      </p>
    </>
  );
}

/** Matches the form's shape: the header, then the two cards. */
export function ExpenseFormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading expense form">
      <Skeleton className="mb-4 h-5 w-32" />
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-2 h-5 w-72 max-w-full" />
      <div className="mt-8 flex max-w-content flex-col gap-6">
        <PanelSkeleton rows={4} />
        <PanelSkeleton rows={4} />
      </div>
    </div>
  );
}
