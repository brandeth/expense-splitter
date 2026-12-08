import { cn } from "@/lib/cn";

/** Loading placeholder. Size it to match the content it stands in for. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block animate-pulse rounded-md bg-bg-tertiary", className)} />;
}
