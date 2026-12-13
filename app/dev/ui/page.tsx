import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil, Plus, Trash2, Utensils } from "lucide-react";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeSwitch } from "@/components/theme/theme-switch";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CurrencyCode } from "@/components/ui/currency-code";
import { InteractiveDemos, PickerDemos } from "./interactive-demos";
import { RateDemos } from "./rate-demos";

export const metadata: Metadata = { title: "UI primitives", robots: { index: false } };

/** Development-only gallery of the UI primitives. Returns 404 in production. */
export default function UiPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-content px-4 py-10 focus:outline-none">
      <h1 className="text-2xl font-extrabold tracking-tight">UI primitives</h1>
      <div className="mt-4 flex items-center gap-4">
        <ThemeToggle className="max-w-56" />
        <ThemeSwitch />
      </div>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus aria-hidden="true" />
            Add expense
          </Button>
          <Button variant="secondary">Settle up</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="danger-outline">Delete group</Button>
          <Button variant="danger-outline" disabled>
            Delete group
          </Button>
          <Button size="sm" variant="secondary">
            Small
          </Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
          <IconButton label="Edit expense">
            <Pencil aria-hidden="true" />
          </IconButton>
          <IconButton label="Delete expense" variant="secondary">
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      </Section>

      <Section title="Amounts">
        <div className="flex flex-wrap items-center gap-6 text-lg">
          <Amount minor={275124} currency="USD" />
          <Amount minor={4850} currency="JPY" />
          <Amount minor={123456} currency="EUR" />
          <Amount minor={21647} currency="USD" variant="balance" showIcon />
          <Amount minor={-4500} currency="USD" variant="balance" showIcon />
          <Amount minor={0} currency="USD" variant="balance" />
        </div>
        <div className="mt-4 rounded-lg bg-owed-subtle px-4 py-3">
          <Amount minor={21647} currency="USD" variant="balance" className="text-xl font-medium" />
          <span className="ml-2 text-sm text-text-primary">large figure on the owed tint</span>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>USD</Badge>
          <Badge tone="accent">Shares</Badge>
          <Badge tone="success">Settlement</Badge>
          <Badge tone="warning">Rates may be outdated</Badge>
          <Badge tone="owe">You owe</Badge>
          <Badge tone="owed">You are owed</Badge>
        </div>
      </Section>

      <Section title="Avatars">
        <div className="flex items-center gap-3">
          <Avatar name="Alex Chen" color="#6366F1" size="sm" />
          <Avatar name="Jordan Park" color="#F59E0B" />
          <Avatar name="Sam Rivera" color="#EC4899" size="lg" />
          <Avatar name="Taylor Kim" color="#14B8A6" size="lg" />
        </div>
      </Section>

      <Section title="Fields">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Description" placeholder="Dinner at Ichiran" />
          <TextField label="Amount" inputMode="decimal" required hint="In the expense's currency" />
          <TextField label="Amount" defaultValue="-5" error="Please enter a valid amount greater than zero." />
          <SelectField label="Currency" defaultValue="USD">
            <option value="USD">$ USD</option>
            <option value="JPY">¥ JPY</option>
            <option value="EUR">€ EUR</option>
          </SelectField>
          <SelectField label="Category (with an icon)" defaultValue="Food & Drink" icon={<Utensils />}>
            <option>Food & Drink</option>
            <option>Transport</option>
          </SelectField>
          <TextAreaField
            label="Description"
            className="sm:col-span-2"
            hint="Optional. Who's in it, or what it's for."
            placeholder="Two weeks in Tokyo and Kyoto"
          />
          <TextAreaField
            label="Note, growing with its text"
            optional
            className="sm:col-span-2"
            rows={1}
            maxRows={6}
            placeholder="e.g. Paid with the group card"
          />
        </div>
      </Section>

      <Section title="Pickers">
        <PickerDemos />
      </Section>

      <Section title="Currency codes">
        <p className="text-sm">
          Hover a code for its name: <CurrencyCode code="CHF" />, <CurrencyCode code="INR" />,{" "}
          <Badge>
            <CurrencyCode code="JPY" />
          </Badge>
        </p>
      </Section>

      <Section title="Exchange rate field">
        <Suspense fallback={<Skeleton className="h-40 w-full" />}>
          <RateDemos />
        </Suspense>
      </Section>

      <Section title="Skeleton">
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
          <Skeleton className="h-5 w-20" />
        </div>
      </Section>

      <Section title="Dialogs and toasts">
        <InteractiveDemos />
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
