import { Suspense } from "react";
import { GuestNudge } from "./guest-nudge";
import { MobileNav } from "./mobile-nav";
import { SidebarContent } from "./sidebar";

/**
 * Signed-in / guest app frame: a fixed group sidebar from `lg` up, and a top
 * bar with a navigation drawer below that. The frame is static; the user's
 * groups and account stream in behind Suspense boundaries in the sidebar.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppFrame
      brandHref="/groups"
      sidebar={(navId) => <SidebarContent navId={navId} />}
      after={
        <Suspense fallback={null}>
          <GuestNudge />
        </Suspense>
      }
    >
      {children}
    </AppFrame>
  );
}

/** The frame itself, shared with the read-only preview (/demo). */
export function AppFrame({
  brandHref,
  sidebar,
  banner,
  after,
  children,
}: {
  brandHref: string;
  /** The sidebar's contents, rendered twice: in the desktop sidebar and the mobile drawer. */
  sidebar: (navId: string) => React.ReactNode;
  /** A line across the top of the content. */
  banner?: React.ReactNode;
  /** Anything after the content, outside <main>. */
  after?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-sidebar shrink-0 border-r border-border-subtle bg-bg-secondary lg:block">
        {sidebar("sidebar-groups-heading")}
      </aside>

      <MobileNav brandHref={brandHref}>{sidebar("drawer-groups-heading")}</MobileNav>

      <main id="main" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
        {banner}
        <div className="mx-auto w-full max-w-page px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>

      {after}
    </div>
  );
}
