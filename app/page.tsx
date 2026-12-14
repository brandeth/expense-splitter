import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { DinnerSplit } from "@/components/landing/dinner-split";
import { DemoGroups } from "@/components/landing/demo-groups";
import { Features } from "@/components/landing/features";
import { HoverMotion } from "@/components/landing/hover-motion";
import { ProductPreview } from "@/components/landing/product-preview";
import { Reveal } from "@/components/landing/reveal";
import {
  AddExpensesArt,
  CreateGroupArt,
  ReceiptArt,
  SettleUpArt,
  StepArrow,
  WalletArt,
} from "@/components/landing/spot-art";
import { Brand } from "@/components/shell/brand";
import { ThemeSwitch } from "@/components/theme/theme-switch";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonStyles } from "@/components/ui/button";
import { landingPreview } from "@/lib/domain/landing";
import { getSampleGroups } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: { absolute: "Expense Splitter: split expenses, settle up, stay friends" },
};

const container = "mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8";

const STEPS = [
  {
    Art: CreateGroupArt,
    title: "Create a group",
    text: "Add the people you share costs with. Friends without an account can join by name.",
  },
  {
    Art: AddExpensesArt,
    title: "Add expenses",
    text: "Enter what it cost, who paid and who's in, in any currency.",
  },
  {
    Art: SettleUpArt,
    title: "Settle up",
    text: "See who owes what at a glance, and the fewest payments to make it even.",
  },
];

/** Time between one "How it works" step's entrance and the next. */
/** Between the FAQ's questions as they rise in: short, so the whole list is there in about 0.65s. */
const FAQ_STAGGER_MS = 50;
/** Between the "Know who owes what" checklist items. */
const CHECK_STAGGER_MS = 100;
const STEP_STAGGER_MS = 600;

const OWES_WHAT = [
  "Every expense in one place, with who paid and who's in",
  "Split equally, by exact amounts, percentages or shares",
  "Balances that update as soon as you add something",
];

const FAQ = [
  {
    question: "How does Expense Splitter work out my share?",
    answer:
      "Each expense is split between the people you pick. Your balance is what you paid minus your shares. Leftover cents go out one at a time, so the shares always add up to the exact total.",
  },
  {
    question: "Can I split an expense unevenly?",
    answer:
      "Yes. Instead of an equal split, choose exact amounts, percentages or shares, and leave out anyone who wasn't part of it.",
  },
  {
    question: "Can I use it for more than one group?",
    answer:
      "Yes: a trip, your flat and the office lunch rota can each have their own group, and your dashboard shows where you stand across all of them.",
  },
  {
    question: "What if we paid in different currencies?",
    answer:
      "Log each expense in the currency you paid in. It's converted to the group's currency at that day's European Central Bank rate, and the rate is saved with the expense, so balances never drift.",
  },
  {
    question: "How do I mark a payment as settled?",
    answer:
      "In the group's Settle up card, choose Record on a suggestion, or record any other payment yourself. Partial payments count too, and balances update straight away.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. Try as Guest opens a demo with five sample groups that you can change freely for 24 hours. Sign up at any point to keep it.",
  },
];

/**
 * The landing page. Fully static: the preview and the figures are worked out
 * from the sample data at build time, and nothing reads the session.
 */
export default function Home() {
  const preview = landingPreview(getSampleGroups()[0]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border-subtle">
        <div className={`${container} flex items-center justify-between gap-4 py-3`}>
          <Brand />
          <nav aria-label="Page sections" className="flex items-center gap-1 max-md:hidden">
            <a href="#how-it-works" className={buttonStyles({ variant: "ghost" })}>
              How it works
            </a>
            <a href="#faq" className={buttonStyles({ variant: "ghost" })}>
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeSwitch />
            <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
              <Link href="/sign-in" className={buttonStyles({ variant: "ghost" })}>
                Sign in
              </Link>
              <Link href="/sign-up" className={buttonStyles({ className: "max-sm:hidden" })}>
                Sign Up
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero */}
        <section aria-labelledby="hero-heading">
          <div
            className={`${container} grid items-center gap-10 pt-10 pb-14 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pt-16 lg:pb-20 xl:gap-16`}
          >
            {/* Left-aligned on phones and beside the drawing; centered on tablets, above it. */}
            <div className="max-w-xl md:mx-auto md:text-center lg:mx-0 lg:text-left">
              <h1 id="hero-heading" className="hero-slide text-3xl font-extrabold tracking-tight text-balance">
                Split expenses. <span className="text-accent sm:block">Settle up. Stay friends.</span>
              </h1>
              <p className="hero-fade mt-4 text-lg text-text-secondary [--hero-delay:60ms] md:text-balance lg:text-wrap">
                Track shared costs in any currency, see who owes what, and settle up in the fewest payments.
              </p>
              <div className="hero-fade mt-8 flex flex-col gap-3 [--hero-delay:120ms] sm:flex-row md:justify-center lg:justify-start">
                <Link
                  href="/guest"
                  prefetch={false}
                  rel="nofollow"
                  className={buttonStyles({ size: "lg", className: "w-full sm:w-auto" })}
                >
                  Try as Guest
                </Link>
                <Link href="/sign-up" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                  Sign Up
                </Link>
              </div>
              <p className="hero-fade mt-4 text-sm text-text-secondary [--hero-delay:180ms]">
                The demo opens with five sample groups. No email needed.
              </p>
            </div>
            <HoverMotion className="mx-auto w-full max-w-xl lg:max-w-none">
              <DinnerSplit className="block w-full" />
            </HoverMotion>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="bg-accent-subtle">
          <div className={`${container} py-14 lg:py-16`}>
            <h2 id="how-heading" className="text-center text-2xl font-bold tracking-tight">
              How it works
            </h2>
            {/* Plays once on scroll: each step rises in, then the arrow to the next draws itself. */}
            <Reveal>
              <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-16">
                {STEPS.map(({ Art, title, text }, index) => (
                  <li
                    key={title}
                    style={{ "--reveal-delay": `${index * STEP_STAGGER_MS}ms` } as React.CSSProperties}
                    className="relative flex flex-col items-center text-center"
                  >
                    <Art className="reveal-rise h-24 w-auto" />
                    <h3 className="reveal-rise mt-4 text-lg font-bold [--reveal-after:80ms]">{title}</h3>
                    <p className="reveal-rise mt-1 max-w-64 text-text-secondary [--reveal-after:160ms]">{text}</p>
                    {index < STEPS.length - 1 && (
                      // Centered on the gap after this step.
                      <StepArrow
                        id={`art-trail-${index}`}
                        className="absolute top-8 left-[calc(100%+2rem)] w-20 -translate-x-1/2 max-md:hidden"
                      />
                    )}
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* Know who owes what */}
        <section aria-labelledby="owes-heading">
          <div
            className={`${container} grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-20 xl:gap-16`}
          >
            {/* Text first in reading order, beside the preview from lg (placed, not reordered).
                Each column reveals on its own, so on phones each plays as it scrolls in; side by
                side, the text follows the card by a beat. */}
            <Reveal className="lg:col-start-2 lg:row-start-1 lg:[--reveal-delay:200ms]">
              <h2 id="owes-heading" className="reveal-rise text-2xl font-bold tracking-tight">
                Know <span className="text-accent">who owes what.</span>
              </h2>
              <p className="reveal-rise mt-3 text-lg text-text-secondary [--reveal-after:80ms]">
                From weekend trips to everyday bills, see what everyone paid and what&apos;s left to settle.
              </p>
              <ul className="mt-6 space-y-3">
                {OWES_WHAT.map((item, index) => (
                  <li
                    key={item}
                    style={{ "--reveal-after": `${200 + index * CHECK_STAGGER_MS}ms` } as React.CSSProperties}
                    className="reveal-rise flex items-start gap-3"
                  >
                    <span
                      aria-hidden="true"
                      className="reveal-pop mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-accent"
                    >
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            {/* The card rises in, then its panels and rows fill in (see ProductPreview). */}
            <Reveal className="lg:col-start-1 lg:row-start-1">
              <div className="reveal-rise relative">
                {/* A soft wash behind the preview. */}
                <div aria-hidden="true" className="absolute -inset-3 rounded-[2rem] bg-accent-subtle sm:-inset-5 lg:-inset-6" />
                <ProductPreview preview={preview} className="w-full" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Features */}
        <section aria-labelledby="features-heading" className="border-t border-border-subtle">
          <div className={`${container} py-16 lg:py-20`}>
            <Reveal className="max-w-2xl">
              <h2 id="features-heading" className="reveal-rise text-2xl font-bold tracking-tight">
                The money part, handled
              </h2>
              <p className="reveal-rise mt-2 text-text-secondary [--reveal-after:80ms]">
                Every figure below comes from the Trip to Japan demo group, worked out by the same code as the app.
              </p>
            </Reveal>
            <div className="mt-8">
              <Features preview={preview} />
            </div>
          </div>
        </section>

        {/* Demo groups */}
        <section id="demo-groups" aria-labelledby="demo-groups-heading" className="border-t border-border-subtle">
          <div className={`${container} py-16 lg:py-20`}>
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 id="demo-groups-heading" className="reveal-rise text-2xl font-bold tracking-tight sm:text-3xl">
                Pick a demo group
              </h2>
              <p className="reveal-rise mt-2 text-text-secondary [--reveal-after:80ms]">
                See how shared expenses work with sample data. No account needed.
              </p>
            </Reveal>
            <div className="mt-10">
              <DemoGroups />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="border-t border-border-subtle">
          {/* A quick entrance (the header's FAQ link lands here, so nobody waits on it). Answers
              slide open and shut, and the plus turns into a minus (see "FAQ" in globals.css). */}
          <Reveal className={`${container} grid gap-8 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:py-20`}>
            <h2 id="faq-heading" className="reveal-rise text-2xl font-bold tracking-tight">
              Frequently asked questions
            </h2>
            <div className="divide-y divide-border border-y border-border">
              {FAQ.map(({ question, answer }, index) => (
                <details
                  key={question}
                  name="faq"
                  open={index === 0}
                  style={{ "--reveal-after": `${100 + index * FAQ_STAGGER_MS}ms` } as React.CSSProperties}
                  className="faq-item reveal-rise"
                >
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                    {question}
                    {/* A plus whose upright bar turns flat when open, leaving a minus. */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      className="size-5 shrink-0 text-accent"
                    >
                      <path d="M5 12h14" />
                      <path d="M12 5v14" className="faq-bar" />
                    </svg>
                  </summary>
                  <p className="max-w-2xl pb-4 text-text-secondary">{answer}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Closing call to action */}
        <section aria-labelledby="cta-heading" className={`${container} pb-16 lg:pb-20`}>
          <Reveal>
            <div className="reveal-rise flex items-center justify-center gap-6 rounded-xl bg-accent-subtle px-6 py-10 sm:px-8 lg:justify-between">
              <ReceiptArt className="w-28 shrink-0 max-lg:hidden" />
              <div className="flex flex-col items-center text-center">
                <h2 id="cta-heading" className="text-2xl font-bold tracking-tight text-balance">
                  Ready to split your next bill?
                </h2>
                <p className="mt-2 text-text-secondary">
                  Try anything in the demo; it resets after a day.
                </p>
                <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  <Link
                    href="/guest"
                    prefetch={false}
                    rel="nofollow"
                    className={buttonStyles({ size: "lg", className: "w-full sm:w-auto" })}
                  >
                    Try as Guest
                  </Link>
                  <Link href="/sign-up" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                    Sign Up
                  </Link>
                </div>
              </div>
              <WalletArt className="w-32 shrink-0 max-lg:hidden" />
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border-subtle">
        <div className={`${container} flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between`}>
          <Brand className="text-sm" />
          <nav aria-label="Footer" className="flex items-center gap-1">
            <a href="#how-it-works" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              How it works
            </a>
            <a href="#faq" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              FAQ
            </a>
          </nav>
          <ThemeToggle className="justify-start gap-3" />
        </div>
      </footer>
    </div>
  );
}
