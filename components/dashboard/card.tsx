import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/** A titled panel: hairline border, no shadow. */
export function Card({
  id,
  title,
  titleId,
  description,
  icon: Icon,
  iconTone = "accent",
  iconStyle = "tile",
  action,
  toolbar,
  className,
  bodyClassName,
  children,
}: {
  /** Id for the section itself, e.g. a link target like #settle-up. */
  id?: string;
  title: string;
  /** Id for the heading, so the section can be labelled by it. The description gets `${titleId}-description`. */
  titleId: string;
  description?: string;
  /** A decorative icon before the title. */
  icon?: LucideIcon;
  /** "error" for destructive sections. */
  iconTone?: "accent" | "error";
  /** "tile": the icon on a tinted square, for main sections. "plain": the bare icon, for compact cards. */
  iconStyle?: "tile" | "plain";
  /** Optional link in the header, e.g. "Manage members". */
  action?: { href: string; label: string };
  /** Optional controls in the header, e.g. an "Add member" button. */
  toolbar?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Optional: a card can be all header, like a danger zone with its one button. */
  children?: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn("scroll-mt-6 rounded-lg border border-border bg-surface", className)}
    >
      <header className={cn("flex flex-wrap items-center justify-between gap-4 px-4 pt-4 sm:px-5", !children && "pb-4")}>
        <div className={cn("flex min-w-0 flex-1 basis-56 gap-3", iconStyle === "tile" ? "items-start" : "items-baseline")}>
          {Icon &&
            (iconStyle === "tile" ? (
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-10 shrink-0 items-center justify-center rounded-md",
                  iconTone === "accent" ? "bg-accent-subtle text-accent" : "border border-error text-error",
                )}
              >
                <Icon className="size-5" />
              </span>
            ) : (
              <Icon
                aria-hidden="true"
                className={cn("size-5 shrink-0 translate-y-1", iconTone === "accent" ? "text-accent" : "text-error")}
              />
            ))}
          <div className={cn("min-w-0", Icon && iconStyle === "tile" && "pt-0.5")}>
            <h2 id={titleId} className="font-semibold">
              {title}
            </h2>
            {description && (
              <p id={`${titleId}-description`} className="mt-0.5 text-sm text-text-secondary">
                {description}
              </p>
            )}
          </div>
        </div>
        {toolbar && <div className="flex shrink-0 items-center gap-2">{toolbar}</div>}
        {action && (
          <Link
            href={action.href}
            className="inline-flex shrink-0 items-center gap-1 rounded-sm text-sm font-semibold text-accent underline-offset-4 hover:underline pointer-coarse:min-h-11"
          >
            {action.label}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        )}
      </header>
      {children && <div className={cn("px-4 pt-3 pb-4 sm:px-5", bodyClassName)}>{children}</div>}
    </section>
  );
}

/** One figure in the row of figure cards at the top of a dashboard. */
export function StatCard({
  icon: Icon,
  label,
  footnote,
  tone = "neutral",
  children,
}: {
  icon: LucideIcon;
  label: string;
  footnote?: React.ReactNode;
  /** Tints the icon tile only; figures carry their own sign and color. */
  tone?: "neutral" | "owe" | "owed" | "accent";
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 gap-3 rounded-lg border border-border bg-surface p-4">
      <span
        aria-hidden="true"
        className={cn(
          "hidden size-9 shrink-0 items-center justify-center rounded-md sm:inline-flex",
          tone === "neutral" && "bg-bg-tertiary text-text-secondary",
          tone === "owe" && "bg-owe-subtle text-owe",
          tone === "owed" && "bg-owed-subtle text-owed",
          tone === "accent" && "bg-accent-subtle text-accent",
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-text-secondary">{label}</p>
        <div className="mt-1 text-lg font-bold sm:text-xl">{children}</div>
        {footnote && <p className="mt-1 text-xs text-text-secondary">{footnote}</p>}
      </div>
    </div>
  );
}

/**
 * A small figure tile with an icon, for summary panels. Render inside a
 * <dl className="flex flex-wrap gap-3">: tiles are at least as wide as their
 * figure and wrap rather than cut it off.
 */
export function StatTile({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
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
