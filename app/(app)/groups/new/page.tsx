import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { NewGroupForm } from "@/components/groups/new-group-form";
import { PanelSkeleton } from "@/components/dashboard/skeletons";
import { requireUser } from "@/lib/data/auth";
import { getDefaultCurrency } from "@/lib/data/groups";

export const metadata: Metadata = { title: "New group" };

export default function NewGroupPage() {
  return (
    <>
      <Link
        href="/groups"
        className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-text-secondary hover:text-text-primary pointer-coarse:min-h-11"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Overview
      </Link>
      <PageHeader title="New group" description="A trip, a shared flat, a weekly lunch: anyone you split costs with." />
      <div className="mt-8">
        <Suspense fallback={<FormSkeleton />}>
          <Form />
        </Suspense>
      </div>
    </>
  );
}

async function Form() {
  const [user, currency] = await Promise.all([requireUser("/groups/new"), getDefaultCurrency()]);
  return <NewGroupForm defaultCurrency={currency} yourName={user.isGuest ? "" : user.displayName} />;
}

function FormSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading form" className="flex flex-col gap-6">
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(var(--detail-pane-width),1fr)]">
        <PanelSkeleton rows={4} />
        <PanelSkeleton rows={4} />
      </div>
      <PanelSkeleton rows={3} />
    </div>
  );
}
