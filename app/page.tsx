import type { Metadata } from "next";
import Link from "next/link";
import { GuestButton } from "@/components/auth/guest-button";
import { Features } from "@/components/landing/features";
import { ProductPreview } from "@/components/landing/product-preview";
import { Brand } from "@/components/shell/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonStyles } from "@/components/ui/button";
import { landingPreview } from "@/lib/domain/landing";
import { getSampleGroups } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: { absolute: "Expense Splitter: split expenses, settle up, stay friends" },
};

/**
 * The landing page. Fully static: the preview and the figures are worked out
 * from the sample data at build time, and nothing reads the session.
 */
export default function Home() {
  const preview = landingPreview(getSampleGroups()[0]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-page items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Brand />
        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
          <Link href="/sign-in" className={buttonStyles({ variant: "ghost" })}>
            Sign in
          </Link>
          <Link href="/sign-up" className={buttonStyles({ variant: "secondary", className: "max-sm:hidden" })}>
            Sign Up
          </Link>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero */}
        <section aria-labelledby="hero-heading" className="border-b border-border-subtle">
          <div className="mx-auto grid w-full max-w-page items-center gap-12 px-4 pt-10 pb-16 sm:px-6 sm:pt-14 lg:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-16 lg:pb-20 xl:gap-16">
            {/* Left-aligned on phones and beside the preview; centered on tablets, above it. */}
            <div className="max-w-xl md:mx-auto md:text-center lg:mx-0 lg:text-left">
              <p className="font-mono text-xs font-medium tracking-wide text-accent uppercase">
                For trips, roommates and everything in between
              </p>
              <h1 id="hero-heading" className="mt-4 text-3xl font-extrabold tracking-tight text-balance">
                Split expenses. <span className="sm:block">Settle up. Stay friends.</span>
              </h1>
              <p className="mt-4 text-lg text-text-secondary md:text-balance lg:text-wrap">
                Log who paid for what, split it any way you like, in any currency. See who owes whom at a glance, and
                the fewest payments to make it even.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row md:justify-center lg:justify-start">
                <GuestButton size="lg" className="w-full sm:w-auto" />
                <Link href="/sign-up" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                  Sign Up
                </Link>
              </div>
              <p className="mt-4 text-sm text-text-secondary">
                The demo opens with five sample groups. No email needed.
              </p>
            </div>
            <ProductPreview preview={preview} className="w-full" />
          </div>
        </section>

        {/* Features */}
        <section aria-labelledby="features-heading" className="mx-auto w-full max-w-page px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h2 id="features-heading" className="text-2xl font-bold tracking-tight">
              The money part, handled
            </h2>
            <p className="mt-2 text-text-secondary">
              Every figure below comes from the Trip to Japan demo group, worked out by the same code as the app.
            </p>
          </div>
          <div className="mt-8">
            <Features preview={preview} />
          </div>
        </section>

        {/* Closing call to action */}
        <section aria-labelledby="demo-heading" className="mx-auto w-full max-w-page px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
          <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 id="demo-heading" className="text-xl font-bold tracking-tight">
                See it with real numbers
              </h2>
              <p className="mt-2 text-text-secondary">
                A trip paid in yen and euros, a flat with unequal rent, an office lunch rota, a birthday gift that&apos;s
                nearly settled, and a camping weekend with a friend who never signed up. Try anything; the demo resets
                after a day.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <GuestButton className="w-full sm:w-auto" />
              <Link href="/sign-up" className={buttonStyles({ variant: "secondary" })}>
                Sign Up
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-subtle">
        <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Brand className="text-sm" />
          <ThemeToggle className="justify-start gap-3" />
        </div>
      </footer>
    </div>
  );
}
