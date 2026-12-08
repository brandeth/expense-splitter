import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { NewGroupForm } from "@/components/groups/new-group-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/data/auth";
import { getDefaultCurrency } from "@/lib/data/groups";

export const metadata: Metadata = { title: "New group" };

export default function NewGroupPage() {
  return (
    <div className="max-w-content">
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
    </div>
  );
}

async function Form() {
  const [user, currency] = await Promise.all([requireUser("/groups/new"), getDefaultCurrency()]);
  return <NewGroupForm defaultCurrency={currency} yourName={user.isGuest ? "" : user.displayName} />;
}

function FormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading form" className="flex flex-col gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-2 h-10 w-full" />
        </div>
      ))}
    </div>
  );
}
