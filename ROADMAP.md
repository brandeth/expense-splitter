# Roadmap

The build plan for Expense Splitter, broken into phases. It follows the challenge's advice to start with the foundation (design system, data model, auth), then layer features on top. Spec paths are relative to `design-reference/`.

**How to use this file**

- Work one phase at a time, and tick tasks off as they land.
- Each phase ends with a **Done when** check. Don't start the next phase until it passes.
- After each phase or task, the agent suggests the next one (see the Workflow section of `AGENTS.md`).
- **Path:** full-stack with Supabase (Postgres, Auth, Row Level Security), decided in Phase 0.

| # | Phase | Status |
|---|-------|--------|
| 0 | Decisions and project setup | In progress |
| 1 | Design system and app shell | Done |
| 2 | Domain engine | Done |
| 3 | Data layer and authentication | Done |
| 4 | Groups and group dashboard | Done |
| 5 | Currency integration | Done |
| 6 | Expense entry | In progress |
| 7 | Settlement flow | Done |
| 8 | Categories and filtering | Done |
| 9 | Guest mode and landing page | In progress (Turnstile is built; switching it on needs the hosted keys) |
| 10 | Quality pass and launch | In progress |
| 11 | Stretch features | Not started |
| 12 | Differentiators: debt simplification and spending charts | Not started |
| 13 | Extra ideas: Wrapped-style summary and installable app | Not started |
| 14 | AI assistant: ask about your groups, then create by chat | Not started |

---

## Phase 0: Decisions and project setup

**Goal:** settle the choices every later phase depends on, and get a deploy pipeline running from day one.

- [x] Choose the path: full-stack (`spec/technical-requirements.md`)
- [x] Choose the database and auth provider: Supabase
- [x] Choose the currency API: Frankfurter v2 (no key needed)
- [x] Choose 1-2 differentiators (`spec/differentiators.md`): debt simplification and interactive spending charts (Phase 12)
- [x] Choose the rounding rule for leftover cents: largest remainder, ties in member order
- [x] Add a root `.env.example` and a `!.env.example` exception in `.gitignore`
- [x] Add a test runner (Vitest) and a `test` script
- [x] Target Node.js 26 LTS (`.nvmrc`, `@types/node` 26)
- [x] Install Node.js 26 LTS locally
- [ ] Set Node 26 on the host
- [x] Choose the hosting provider: Vercel
- [ ] Set up the shared hosted Supabase project (`frontend-projects`): run the migrations in its SQL Editor, expose the `expense_splitter` schema, and save its keys to the host. Step by step in [`docs/deployment.md`](docs/deployment.md). Local development runs on the CLI stack meanwhile.
- [x] Push the repo to GitHub, connect it to the host, and deploy (live at https://reygarcia-expense-splitter.vercel.app/)

**Done when:** decisions are recorded in `AGENTS.md` and `README.md`, `npm test` runs, and a live preview URL exists.

## Phase 1: Design system and app shell

**Goal:** the brand kit wired into the app, with a responsive shell to build features inside.
**Spec:** `guidance/brand-kit.md`, `starter/`, `guidance/accessibility.md`, `guidance/patterns.md` (navigation)

- [x] Move `tokens.css` and the Tailwind theme mapping into the app's global styles. Remove the template colors.
- [x] Load Manrope and IBM Plex Mono with `next/font`, and point `--font-sans` / `--font-mono` at them. Remove Geist.
- [x] Theme: follow the OS setting, add a light/dark/system toggle that saves the choice, and set `data-theme` from an inline `<head>` script so there's no flash
- [x] UI primitives: Button, IconButton, Input, Select, Dialog/Sheet, Avatar (initials on `avatarColor`), Amount (mono, tabular-nums), Badge, Skeleton, Toast/live region
- [x] Install Lucide, and set the icon stroke to 1.5-1.8
- [x] App shell: group sidebar on desktop, menu drawer on mobile, skip link, landmarks, `aria-current`
- [x] Custom SVG favicon, and per-page titles
- [x] Replace the template `app/page.tsx` with a placeholder
- [x] Dev-only primitives gallery at `/dev/ui` (404 in production)

**Done when:** the shell renders in both themes with no theme flash, keyboard focus is visible everywhere, and nothing scrolls horizontally from 320px up.

## Phase 2: Domain engine

**Goal:** all money logic as pure, tested TypeScript, independent of UI and storage.
**Spec:** `data/README.md` (types and edge cases), `spec/core-requirements.md` (features 3-7), `spec/technical-requirements.md` (balance calculation)

- [x] Copy `sample-groups.json` into the app (`data/`) so tests and the guest seed don't depend on `design-reference/`
- [x] Domain types (Group, Member, Expense, Split, Settlement), based on `data/README.md` (`lib/domain/types.ts`)
- [x] Minor-unit currency formatting (`lib/money/format.ts`), built for the Amount component
- [x] Money helpers: integer minor units, per-currency decimals (JPY 0), conversion with a stored rate, amount parsing, `Intl.NumberFormat` formatting for the 10 required currencies (`lib/money/`)
- [x] Split calculators: equal (with exclusions), exact, percentage, shares, with deterministic remainder distribution (`lib/domain/splits.ts`)
- [x] Split validation with plain-language errors ("Percentages must add up to 100%. Currently: 95%")
- [x] Balance calculation: per-member net balance in the group currency, with a residual threshold of 0.01 (`lib/domain/balances.ts`)
- [x] Settle-up suggestions from net balances, direct pairwise debts for context, and validation that rejects settling a debt that doesn't exist
- [x] Group summaries: total spent, your total paid, your total share
- [x] Tests against every edge case in `data/README.md` (70 tests; the engine reproduces all 43 sample splits)

**Done when:** tests pass for all sample groups, every group's balances sum to 0, splits always add up to the expense total, and Sarah's Birthday shows Chloe owing Ben $14.37.

## Phase 3: Data layer and authentication

**Goal:** a real database and real accounts, behind one data-access interface that guest mode can also implement.
**Spec:** `spec/technical-requirements.md` (database, authentication), `spec/core-requirements.md` (10, data persistence)

- [x] Install `@supabase/supabase-js` and `@supabase/ssr`, with server and browser clients (read the bundled Next.js auth docs first)
- [x] Supabase CLI for local development and migrations (local stack on ports 554xx, `npm run db:*` scripts)
- [x] Schema: profiles (display name, default currency), groups, members (name-only allowed), expenses (with stored `exchange_rate` and an override flag), splits, settlements, custom categories
- [x] Row Level Security policies: members can only see and change their own groups' data (pgTAP tests in `supabase/tests/`)
- [x] Migrations, plus the sample groups loaded through the `import_groups` function (guest demo and "Add example groups"); `seed.sql` adds a local test account
- [x] Data-access layer (`lib/data/`). Guests are anonymous Supabase users, so one database implementation serves both.
- [x] Auth flows: sign up, sign in, sign out, password reset, a session that survives a browser restart
- [x] Protected routes that redirect to sign-in (`proxy.ts`)
- [x] Efficient queries: the group list is one query with expense counts; a group page loads only that group

**Done when:** a new account can sign in on two browsers and see the same data, protected routes redirect, and the guest store loads all 5 sample groups. ✅ Verified locally: a second client sees the same groups, `/groups` redirects to sign-in, and `/guest` opens a session with all 5 groups and 43 expenses.

## Phase 4: Groups and group dashboard

**Goal:** browse groups and see where each one stands. Design challenge #2.
**Spec:** `spec/design-challenges.md` #2, `spec/core-requirements.md` (1, 5), `guidance/patterns.md`, `preview.jpg`

- [x] **Design check-in first:** agree on the dashboard's information hierarchy and how it changes across breakpoints
- [x] Sidebar group list, with your net balance per group
- [x] Group dashboard: your balance card, group summary, member balances, recent activity, settle-up nudges
- [x] Expense list (newest first) with an expandable detail view (payer, split breakdown, original and converted amounts)
- [x] Group CRUD: create, edit (name, description, currency), delete only when all debts are settled, with confirmation
- [x] Members: add by name (email optional), remove only when their balance is zero
- [x] Empty states, and a welcoming new-group state
- [x] Skeleton loading that matches the final layout

**Done when:** all 5 sample groups display correctly, the 5-member Camping Weekend layout holds up, and the design decisions are written in the README.

## Phase 5: Currency integration

**Goal:** live exchange rates that are cached, stored, and fail gracefully.
**Spec:** `spec/technical-requirements.md` (currency conversion API), `spec/core-requirements.md` (7)

- [x] Server-side rate fetching. The browser never calls the provider directly.
- [x] Rate caching (hourly to daily) using the framework's caching APIs (read the bundled Cache Components docs first)
- [x] Fallback to the last cached rate with a "rates may be outdated" notice, without blocking entry
- [x] Store the rate on each expense and settlement, and support a manual override. Expenses save their rate and override flag (Phase 6), and editing keeps the saved rate; payments save their rate too (Phase 7).
- [x] Show original and converted amounts, with currency codes explained (`<abbr>` or an `aria-label`)

**Done when:** a JPY expense in a USD group converts with a live rate, the rate stays fixed after save, and turning off the API still lets you add expenses. (Checked end to end once Phase 6 can save expenses; the outage path is covered by `lib/data/rates.test.ts` and the `/dev/ui` gallery.)

## Phase 6: Expense entry

**Goal:** fast logging for the common case, with every split type available. Design challenge #1.
**Spec:** `spec/design-challenges.md` #1, `spec/core-requirements.md` (2-4), `guidance/patterns.md` (forms)

- [x] **Design check-in first:** the fast path, how to reach advanced splits, and mobile sheet vs. desktop panel (a page of its own, a segmented split switcher, payer chips defaulting to you, one compact details row; see the README)
- [x] Amount-first form with smart defaults: today, the group currency, the last category used, paid by you, split equally among everyone
- [x] Payer selection and member chips for the split, with "3 of 4 selected" announced
- [x] Split type switcher (equal, exact, percentage, shares), with a live per-person preview and inline validation
- [x] Create, edit and delete (with confirmation), saved atomically by `create_expense` / `update_expense`. The form keeps its data if saving fails.
- [ ] Optimistic updates. Not done yet: saving waits for the server before returning to the dashboard.
- [x] The split method appears on expenses in the timeline when it isn't equal (built in Phase 4)

**Done when:** an equal split takes a handful of taps on mobile, every split type validates with clear errors, and the flow works with the keyboard alone and with a screen reader.

## Phase 7: Settlement flow

**Goal:** settling up feels clear, trustworthy and satisfying. Design challenge #3.
**Spec:** `spec/design-challenges.md` #3, `spec/core-requirements.md` (6), `guidance/patterns.md` (settlement flow)

- [x] **Design check-in first:** how suggestions are presented, the record-payment flow, partial payments, and the "all settled up" moment (a confirm dialog from each suggestion plus a manual "Record a payment", live remainder, optional other currency, delete-only fixes, a quiet success state; see the README)
- [x] Pairwise suggestions, with no nudges for amounts under $1 (small debts stay listed quietly, with a smaller Record button, and the overview never nudges about them)
- [x] Record a settlement from a suggestion in one tap, with the amount and date editable for partial payments (plus "Record a different payment" for any valid pair, and payments in another currency with a stored rate)
- [x] Settlements shown in the timeline, visually distinct from expenses, with Delete in the expanded row
- [x] Balances update immediately, and the result is announced through an `aria-live` region (the confirmation toast; the remainder in the dialog is live too)
- [x] A celebratory "all settled up" state (the check draws in when a payment gets the group there, static with reduced motion)

**Done when:** a partial settlement leaves the correct remainder, a group can be settled to zero, and the outcome is announced to screen readers.

## Phase 8: Categories and filtering

**Goal:** organize spending and break it down.
**Spec:** `spec/core-requirements.md` (8)

- [x] 9 predefined categories with icons, plus custom categories per group or user (per group: added from the expense form or Settings, renamed and deleted in Settings, one shared tag icon)
- [x] Filters by category, date range and member (payer or participant) that combine (a filter bar above Activity, kept in the URL, with removable chips and an announced count)
- [x] Spending breakdown by category, with totals and percentages (follows the filters; each category links to filter Activity)

**Done when:** a combined filter such as "Food & Drink in March paid by Alex" returns the right expenses, and custom categories work in filters and in the breakdown.

## Phase 9: Guest mode and landing page

**Goal:** a visitor sees the product working within seconds.
**Spec:** `spec/core-requirements.md` (11, guest mode), `README.md` (the guest experience)

- [x] `/guest` route: one click from the landing page into a session seeded with the 5 sample groups (built in Phase 3)
- [x] Every feature works for guests. Sign-up prompts are gentle and explain what signing up unlocks. (A sidebar card lists what an account keeps; a guest's first saved expense, payment or group adds one "Want to keep this?" toast with a link.)
- [x] Guest to account: let a guest keep their demo data by adding an email and password to the anonymous user (`updateUser`), instead of starting a new account (sign-up does this for guests, then confirms "Account created")
- [ ] Bot protection for guest sign-ins on the hosted project (CAPTCHA or Turnstile), on top of Supabase's anonymous sign-in rate limit. Built: Cloudflare Turnstile on Try as Guest, `/guest`, sign-in, sign-up and the reset email, checked by Supabase, tested locally with Cloudflare's test keys. Left: switch it on once every app in the shared project sends a token (`docs/deployment.md`, Part 5).
- [x] Abuse limits: storage caps enforced in the database, per-column updates, guest cleanup that doesn't rely on the app label, guest sign-in from the browser, and no framing by other sites
- [x] Landing page: hero with the value proposition, 3-4 feature highlights, "Sign Up" and "Try as Guest" CTAs (a coded preview of Trip to Japan and four highlights, each with a figure computed from the sample data; redesigned in Phase 10 from a reference mockup: dinner illustration in the hero, How it works, the preview under "Know who owes what", FAQ and a closing call to action)
- [x] Landing performance: interactive in under 2 seconds, no heavy assets blocking the first render (fully static, no image downloads: the illustrations are inline SVG; about 40 ms to interactive on a local production build; re-measure on the host in Phase 10)

**Done when:** an incognito visitor can go from the landing page to exploring Trip to Japan in one click, and guest data doesn't carry over to the next visit.

## Phase 10: Quality pass and launch

**Goal:** a submission-ready product.
**Spec:** `guidance/accessibility.md`, `spec/technical-requirements.md` (performance targets), `README-template.md`

- [ ] Responsive pass across phone, tablet and desktop, with 44px touch targets (phone width checked during the accessibility audit: no sideways scrolling, every control 44px with touch; tablet still to do)
  - [x] Phone layout for adding and editing expenses: compact rows, native keyboard and date picker, sheets for category, payer and currency, one member list, Save fixed at the bottom, a prompt before discarding changes (checked at 320px and 390px in both themes, axe clean; to try on a real phone)
- [ ] Accessibility audit: keyboard-only run, screen reader run, 200% zoom, reduced motion, axe or Lighthouse
  - [x] axe on every page in light and dark (avatar contrast fixed), keyboard-only run, focus after failed submits, 200% zoom, reduced motion
  - [ ] Screen reader run with NVDA (needs a person at the keyboard)
- [ ] Performance: skeletons with no layout shift, optimistic updates, smooth scrolling with 50+ expenses
  - [x] Skeletons with no layout shift (CLS 0.008 or less on desktop, 0 on phones, on a production build)
  - [x] Smooth with 50+ expenses (166 tested: off-screen rows skip layout and paint; adding an expense about 0.6 s to confirmation)
  - [ ] Optimistic updates (re-measure on the host first: locally the save already confirms in about 0.6 s)
- [x] Error states: specific messages, never raw errors, no lost form data (dropped requests keep the form and say so; error and not-found pages inside the app)
- [x] Deployment guide: hosted Supabase, migrations, auth settings, Vercel and Turnstile, step by step ([`docs/deployment.md`](docs/deployment.md))
- [x] Read-only preview at `/demo`: the sample groups with no sign-in or bot check, prerendered, for the Frontend Mentor screenshot and for sharing (changes lead to the full demo at `/guest`)
- [ ] Production deploy with environment variables set, tested in incognito
- [ ] Lighthouse scores of at least 85 for Performance and 90 for Accessibility and Best Practices, recorded in the README
- [ ] Complete the README: design decisions, journey, AI reflection, self-assessment, screenshot

**Done when:** the Lighthouse targets are met on the live URL, and the README is complete.

## Phase 11: Stretch features

**Spec:** `spec/core-requirements.md` (12-15)

- [ ] Activity feed: all group events, relative times, pagination, near real time
- [ ] Recurring expenses: weekly, biweekly or monthly; pause; edit the template; one-off adjustments
- [ ] Export and reports: CSV export, per-member and per-category summaries, date ranges
- [ ] Performance targets from feature 15

## Phase 12: Differentiators

**Spec:** `spec/differentiators.md` (1 and 2). Chosen: debt simplification first, then interactive charts. Debt simplification builds on the settle-up suggestions that already exist, and it makes the "fewest payments" wording on the landing page, the highlights and the group's Settle up card true; the charts grow out of the category breakdown. Not chosen: smart suggestions and receipt scanning (differentiators 3 and 4).

### 12a. Debt simplification

Today `suggestSettlements` pairs whoever owes most with whoever is owed most. That never needs more payments than the people involved minus one, but it isn't always the minimum: when the balances split into smaller groups that each sum to zero, settling each group on its own saves a payment per group.

- [ ] **Design check-in first:** how to show the before/after (direct debts vs. simplified payments: two lists, a count like "6 payments → 3", or a small graph), where it lives (the Settle up card, a "How is this worked out?" disclosure, or its own view), and how it reads on a phone and to a screen reader
- [ ] Optimal algorithm in `lib/domain/` (pure, tested): find the most subsets of non-zero balances that each sum to zero (bitmask dynamic programming over subsets), then settle each subset with the greedy pairing, so the payment count is the people involved minus the number of subsets. Exact up to 20 members with a non-zero balance; above that, fall back to today's greedy result (groups allow 100 members)
- [ ] Tests: every sample group, the spec's chain (Alice owes Bob $10, Bob owes Carol $10 → one payment), circular debts, already-settled members, one-minor-unit residuals (`isSettled`), a 20-member case under a time budget, and a property check that after all suggested payments every balance is zero
- [ ] "Before" is `computeDirectDebts` (the debts as the expenses created them); "after" is the simplified list. Show both, and how many payments it saves
- [ ] Switch the Settle up card and the overview nudges to the new suggestions; `validateSettlement` and recording a payment don't change
- [ ] Keep or soften the "fewest payments" wording to match what ships
- [ ] README: the algorithm, why it was chosen over pure greedy, its limits, and what was learned

**Done when:** every sample group gets the fewest possible payments, a group whose balances split into zero-sum subsets saves a payment compared with greedy, all balances reach zero after the suggestions, and the before/after is clear on a phone and with a screen reader.

### 12b. Interactive spending charts

- [ ] **Design check-in first:** which charts (spending over time by week or month, category breakdown, who paid for what, balance history), where they live (the group page, an Insights tab or its own page), and the library (Recharts, visx or hand-drawn SVG), weighing bundle size against the performance targets
- [ ] Read models in `lib/domain/` (pure, tested): spending per week or month, per category, per member, and each member's balance over time, in the group currency with stored rates
- [ ] Charts follow the Activity filters, like the category breakdown does
- [ ] Colors from the tokens only (category colors or member `avatarColor`), legible in both themes, never color alone
- [ ] Tooltips that work with hover, touch and keyboard; every chart has a text or table alternative for screen readers
- [ ] Responsive: readable at 320px, no sideways scrolling, touch-friendly
- [ ] Export a chart as an image (optional in the spec)
- [ ] README: the chart choices, the library decision and what was learned

**Done when:** Trip to Japan's charts match its figures and follow the filters, they read well in both themes from phone to desktop, and axe reports no issues.

## Phase 13: Extra ideas

**Source:** the challenge's "Ideas to test yourself" that no spec file covers. (Recurring expenses are in Phase 11; charts, debt simplification and AI are differentiators.)

### 13a. Wrapped-style spending summary

- [ ] **Design check-in first:** the period (a whole trip, a month or any date range), the cards (total spent, top category, biggest expense, who paid most, busiest day, payments made) and how sharing works. A share link would let people outside the group see its figures: decide between a downloadable image only and a public link (which needs a new, revocable share token and its own RLS policy)
- [ ] Read model in `lib/domain/` (pure, tested), reusing the filters' date ranges and the dashboard read models
- [ ] The summary view, with motion that respects reduced motion and stays inside the WCAG 2.2.2 time limit
- [ ] A share image (`next/og`), read the bundled docs first
- [ ] README: the design and what's shared

### 13b. Installable, offline-capable app

- [ ] **Decide the offline scope first:** read-only (the app shell and the groups you last opened) or also adding expenses offline (a queue that syncs later, with conflicts and rates to handle)
- [ ] Web app manifest (`app/manifest.ts`) with name, theme colors from the tokens, and icons from the existing logo; read the bundled Next.js PWA guide first
- [ ] Service worker: cache the shell and static assets; never cache another person's data after sign-out
- [ ] An offline state that says what works and what doesn't
- [ ] Check installing on Android and desktop Chrome and adding to the iOS home screen, and that Lighthouse still meets its targets

**Done when:** the app installs, opens offline in the agreed scope, and says clearly when something needs a connection.

## Phase 14: AI assistant

**Source:** the developer's own idea; no spec file covers it. A chat that answers questions about your groups, then prepares new groups, expenses and payments for you to confirm. Start it after Phase 10, because launch items are still open.

**Decided:** the AI provider is reached through the [Vercel AI Gateway](https://vercel.com/docs/ai-gateway/pricing) free tier ($5 of credit a month, a subset of models, lower rate limits, checked December 2026). Read-only chat ships first. The assistant never saves anything itself: every write is a card the user confirms. It has no tools for deleting or for changing settings.

### 14a. Setup and safeguards

- [ ] **Check the free tier first:** it needs a payment method on file, and some users report the monthly credit didn't renew. Confirm both on the project's own Vercel account before building on it, and don't buy credits by accident: that ends the free credit
- [ ] **Choose the model:** compare free-tier models that support tool use (for example Gemini 2.5 Flash-Lite, GPT-5 mini and gpt-oss-120b) on a fixed set of questions about the sample groups, for right tool, right figures, speed and cost
- [ ] **Privacy:** pick a provider that doesn't train on prompts, and check that the free tier can enforce it. Send names and figures only when a question needs them, and never emails. Say in the chat that messages go to an outside AI provider
- [ ] **Usage caps in the database**, like `enforce_limits`: messages per user per day (starting point: 10 for guests, 30 for accounts) and a cap for the whole app, because the demo is public and one visitor could use up the month's credit. Also cap message length, history length and tool steps per message
- [ ] The provider key stays on the server, and the model name is an environment variable. With no key set, the chat is hidden and the app works as before
- [ ] Migration, RLS policies and pgTAP tests for the usage table; add the new variables to `.env.example` and `docs/deployment.md`

### 14b. Read-only chat

- [ ] **Design check-in first:** where it lives (a side panel, a sheet on phones, or its own page), its name, the suggested questions, and whether conversations are kept or cleared on reload
- [ ] Read tools over `lib/data/` and the read models in `lib/domain/dashboard.ts`: overview totals, one group's balances, settle-up suggestions, category breakdown, and expenses found with the existing filters. Tools return amounts already formatted, and the assistant never does its own money math
- [ ] A streaming route handler that checks the session with `requireLiveUser` and runs tools as the signed-in user, so RLS applies. Read the bundled Next.js docs first
- [ ] Text from groups and expenses is treated as data, never as instructions
- [ ] Clear states for thinking, stopped, over the daily cap, rate limited and unavailable; none of them affect the rest of the app
- [ ] Accessible: keyboard use, focus handling, answers announced once rather than word by word, amounts spoken in words, 44px targets, both themes
- [ ] Tests for the tools and the caps, plus the question set from 14a as a repeatable check

**Done when:** a guest can ask who owes them, what a trip cost by category and how to settle up, every figure matches the dashboard, and the caps hold when the API is called directly.

### 14c. Create with confirmation

- [ ] **Design check-in first:** what the confirmation card shows, and whether it can be edited in place or opens the prefilled form
- [ ] Move the group validation in `createGroupAction` into a shared, tested helper, so the form and the assistant follow the same rules
- [ ] Tools that only prepare a new group, an expense or a payment. The card shows everything that will be saved, and Confirm goes through the same validation and data functions as the forms (`parseExpenseForm`, `parseSettlementForm`, `createGroup`, `createExpense`, `createSettlement`)
- [ ] When something is missing or unclear (two people called Sam, no currency, no group), the assistant asks instead of guessing
- [ ] Confirm saves once, even if clicked twice, and an outdated card is re-checked against current balances
- [ ] Saved changes refresh the dashboard, are announced, and call `noteGuestChange` for guests
- [ ] README: the design, model choice, safeguards, limits and what was learned

**Done when:** "Add $60 dinner paid by me, split with everyone" gives a correct card, nothing is saved before Confirm, the saved expense matches one made with the form, and instructions hidden in an expense description can't change any data.
