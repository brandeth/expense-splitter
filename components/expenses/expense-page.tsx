import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { CurrencyCode } from "@/components/ui/currency-code";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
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

/**
 * Mirrors the form element for element, so nothing moves when it arrives: the header, then details and
 * the summary side by side from xl (the summary as tall as the details, its total panel taking the rest),
 * "Who paid and who's in" below with chips on the left and the share table on the right, the split
 * message under both, and the buttons. Narrower screens stack details, split, summary, as the form does.
 * Text placeholders take one line of the real text's size (`Line`), and controls keep their real heights.
 */
export function ExpenseFormSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading expense form">
      <Line className="mb-4 w-32 text-sm pointer-coarse:h-11" />
      <Line className="w-48 text-2xl font-extrabold tracking-tight" />
      <Line className="mt-1 w-72 max-w-full" />
      <div className="mt-8 flex flex-col gap-6">
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(var(--detail-pane-width),1fr)]">
          <CardSkeleton title="w-36" className="xl:col-start-1 xl:row-start-1">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-3">
                <FieldSkeleton label="w-16" />
                <FieldSkeleton label="w-16" />
              </div>
              <FieldSkeleton label="w-28" />
              <div className="grid gap-4 sm:grid-cols-2">
                <FieldSkeleton label="w-10" />
                <FieldSkeleton label="w-16" />
              </div>
              <div className="flex h-8 items-center pointer-coarse:h-11">
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </CardSkeleton>

          <CardSkeleton title="w-44" className="xl:col-span-2 xl:col-start-1 xl:row-start-2">
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-x-0">
              <div className="flex min-w-0 flex-col gap-5 xl:pr-6">
                <div>
                  <Line className="mb-2 w-14 text-sm" />
                  <ChipsSkeleton />
                </div>
                <div>
                  <div className="mb-1 flex min-h-8 items-center pointer-coarse:min-h-11">
                    <Line className="w-40 text-sm" />
                  </div>
                  <ChipsSkeleton />
                </div>
                <div>
                  <Line className="mb-1.5 w-20 text-sm" />
                  <Skeleton className="h-11.5 w-full pointer-coarse:h-13.5" />
                </div>
              </div>
              <div className="min-w-0 xl:self-stretch xl:border-l xl:border-border-subtle xl:pl-6">
                <div className="overflow-hidden rounded-md border border-border-subtle text-sm">
                  <div className="flex h-8 items-center justify-between bg-bg-secondary px-3">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex h-10.25 items-center gap-3 border-t border-border-subtle px-3">
                      <Skeleton className="size-6 shrink-0 rounded-full!" />
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="ml-auto h-3.5 w-14" />
                    </div>
                  ))}
                  <div className="flex h-9.75 items-center justify-between border-t border-border bg-bg-secondary px-3">
                    <Skeleton className="h-3.5 w-10" />
                    <Skeleton className="h-3.5 w-16" />
                  </div>
                </div>
              </div>
              {/* The message wraps to two lines on phones. */}
              <div className="rounded-md border border-border-subtle px-3 py-2.5 text-sm xl:col-span-2">
                <Line className="w-64 max-w-full" />
                <Line className="w-32 sm:hidden" />
              </div>
            </div>
          </CardSkeleton>

          <CardSkeleton
            title="w-40"
            className="xl:col-start-2 xl:row-start-1 xl:flex xl:flex-col xl:self-stretch"
            bodyClassName="xl:flex xl:flex-1 xl:flex-col"
          >
            <div className="flex flex-col gap-4 xl:flex-1">
              <div className="flex flex-wrap gap-3">
                {/* Laid out like StatTile: the icon against the tile, the figure over its label. */}
                {["w-20", "w-8", "w-12"].map((width, i) => (
                  <div
                    key={i}
                    className="relative flex min-w-fit flex-1 basis-32 flex-col rounded-md border border-border-subtle py-2.5 pr-3 pl-14"
                  >
                    <Skeleton className="absolute top-1/2 left-3 size-8 -translate-y-1/2" />
                    <Line className={cn("text-base font-bold", width)} />
                    <Line className="w-14 text-xs" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col rounded-md border border-border-subtle px-4 py-3 xl:flex-1">
                <div className="flex flex-col justify-center pb-3 xl:flex-1">
                  <Line className="w-24 text-sm" />
                  <Line className="mt-1 w-36 text-3xl font-bold" />
                </div>
                <div className="border-t border-border-subtle pt-3 text-sm">
                  <Line className="w-4/5" />
                  <Line className="w-1/3 sm:hidden" />
                </div>
              </div>
            </div>
          </CardSkeleton>
        </div>

        <div className="flex gap-3 border-t border-border-subtle pt-6">
          <Skeleton className="h-10 w-32 pointer-coarse:h-11" />
          <Skeleton className="h-10 w-20 pointer-coarse:h-11" />
        </div>
      </div>
    </div>
  );
}

/**
 * One line of text: as tall as the line box of the text it stands in for (pass that text's size and
 * weight), with a shorter bar inside, so headings and labels take exactly their real height.
 */
function Line({ className }: { className?: string }) {
  return (
    <span className={cn("flex h-lh items-center", className)}>
      <Skeleton className="h-[0.75em] w-full" />
    </span>
  );
}

/** A Card's frame: the icon tile and title, then the body, with the same padding. */
function CardSkeleton({
  title,
  className,
  bodyClassName,
  children,
}: {
  /** The title's width, roughly as long as the real one. */
  title: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface", className)}>
      <div className="flex items-start gap-3 px-4 pt-4 sm:px-5">
        <Skeleton className="size-10 shrink-0" />
        <Line className={cn("mt-0.5 font-semibold", title)} />
      </div>
      <div className={cn("px-4 pt-3 pb-4 sm:px-5", bodyClassName)}>{children}</div>
    </div>
  );
}

/** A label above a 40px control (44px on touch screens), like TextField and SelectField. */
function FieldSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Line className={cn("text-sm font-medium", label)} />
      <Skeleton className="h-10 w-full pointer-coarse:h-11" />
    </div>
  );
}

/** A row of four member chips, about as wide as typical names. */
function ChipsSkeleton() {
  return (
    <div className="flex flex-wrap gap-2">
      {["w-26", "w-37", "w-36", "w-35"].map((width, i) => (
        <Skeleton key={i} className={cn("h-10.5 rounded-full! pointer-coarse:h-11", width)} />
      ))}
    </div>
  );
}
