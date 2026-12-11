import { Skeleton } from "@/components/ui/skeleton";

/** Loading shapes that match the dashboards, so nothing jumps when data arrives. */

export function StatRowSkeleton() {
  return (
    <div className="grid gap-3 min-[25rem]:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border border-border bg-surface p-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-7 w-28" />
          <Skeleton className="mt-2 h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

export function PanelSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <Skeleton className="h-5 w-32" />
      <div className="mt-4 flex flex-col gap-4">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-9 shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="mt-1.5 h-3 w-2/5" />
            </div>
            <Skeleton className="h-5 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="mt-6">
      <StatRowSkeleton />
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_var(--detail-pane-width)]">
        <div className="flex flex-col gap-6">
          <PanelSkeleton rows={3} />
          <PanelSkeleton rows={6} />
        </div>
        <div className="flex flex-col gap-6">
          <PanelSkeleton rows={4} />
          <PanelSkeleton rows={4} />
        </div>
      </div>
    </div>
  );
}
