import Link from "next/link";
import { Eye } from "lucide-react";
import { AppFrame } from "@/components/shell/app-shell";
import { GroupNavList, SidebarFrame, type NavGroup } from "@/components/shell/sidebar";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { groupCard } from "@/lib/domain/dashboard";
import { PREVIEW_USER_ID, previewGroups, previewHrefById } from "@/lib/preview";

/** Where every "change something" control in the preview goes: the full guest demo. */
export const FULL_DEMO_HREF = "/guest";

/**
 * The read-only preview's frame: the app's sidebar with the sample groups, and
 * a line saying what this is, with the way into the full demo. Nothing here
 * reads the session, so it renders at build time.
 */
export function PreviewShell({ children }: { children: React.ReactNode }) {
  return (
    <AppFrame brandHref="/" sidebar={(navId) => <PreviewSidebar navId={navId} />} banner={<PreviewBanner />}>
      {children}
    </AppFrame>
  );
}

function PreviewSidebar({ navId }: { navId: string }) {
  const groups: NavGroup[] = previewGroups().map((group) => ({
    id: group.id,
    name: group.name,
    currency: group.currency,
    balance: groupCard(group, PREVIEW_USER_ID).yourBalance,
  }));
  return (
    <SidebarFrame
      navId={navId}
      brandHref="/"
      groups={
        <GroupNavList groups={groups} overviewHref="/demo" groupHref={previewHrefById} newGroupHref={FULL_DEMO_HREF} />
      }
      account={
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-sm font-semibold">Preview</p>
          <Badge tone="accent">Read-only</Badge>
        </div>
      }
    />
  );
}

function PreviewBanner() {
  return (
    <div className="border-b border-border-subtle bg-bg-secondary">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <p className="flex min-w-0 flex-1 basis-72 items-start gap-2 text-sm text-text-secondary">
          <Eye aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-text-tertiary" />
          <span>
            <span className="font-semibold text-text-primary">Read-only preview</span> of the sample groups. The full
            demo lets you add expenses and record payments, no email needed.
          </span>
        </p>
        <Link href={FULL_DEMO_HREF} prefetch={false} rel="nofollow" className={buttonStyles({ size: "sm" })}>
          Try the full demo
        </Link>
      </div>
    </div>
  );
}
