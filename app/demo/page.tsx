import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { FULL_DEMO_HREF } from "@/components/demo/preview-shell";
import { OverviewDashboard } from "@/components/dashboard/overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { buttonStyles } from "@/components/ui/button";
import { PREVIEW_NOW, PREVIEW_USER_ID, previewGroups, previewHrefById } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Preview",
  description: "A read-only look at Expense Splitter with five sample groups. No sign-up needed.",
};

export default function DemoOverviewPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Where you stand across all your groups."
        actions={
          <Link href={FULL_DEMO_HREF} prefetch={false} rel="nofollow" className={buttonStyles()}>
            <Plus aria-hidden="true" />
            New group
          </Link>
        }
      />
      <OverviewDashboard
        groups={previewGroups()}
        userId={PREVIEW_USER_ID}
        now={PREVIEW_NOW}
        groupHref={previewHrefById}
        newGroupHref={FULL_DEMO_HREF}
      />
    </>
  );
}
