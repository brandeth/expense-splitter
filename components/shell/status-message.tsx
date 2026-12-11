import type { LucideIcon } from "lucide-react";
import { Brand } from "@/components/shell/brand";
import { cn } from "@/lib/cn";

/**
 * A page-level message for when there's nothing to show: a page that didn't load, or one that
 * doesn't exist. Says what happened and what to do next, never a raw error.
 */
export function StatusMessage({
  icon: Icon,
  tone = "accent",
  title,
  children,
  actions,
  reference,
  className,
}: {
  icon: LucideIcon;
  /** "error" when something failed; "accent" when it's simply not there. */
  tone?: "accent" | "error";
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
  /** The error's digest, so a report can be matched to the server's log. */
  reference?: string;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto flex max-w-md flex-col items-center py-12 text-center sm:py-20", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "mb-5 inline-flex size-12 items-center justify-center rounded-lg",
          tone === "accent" ? "bg-accent-subtle text-accent" : "border border-error text-error",
        )}
      >
        <Icon className="size-6" />
      </span>
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      <div className="mt-2 text-text-secondary">{children}</div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>
      {reference && (
        <p className="mt-6 text-xs text-text-secondary">
          Reference <span className="figures">{reference}</span>
        </p>
      )}
    </div>
  );
}

/** For pages outside the app shell (no sidebar): the logo, then the message in the middle of the page. */
export function StandaloneStatus({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-page items-center px-4 py-5 sm:px-6 lg:px-8">
        <Brand />
      </header>
      <main id="main" tabIndex={-1} className="flex flex-1 justify-center px-4 pb-16 focus:outline-none">
        {children}
      </main>
    </div>
  );
}
