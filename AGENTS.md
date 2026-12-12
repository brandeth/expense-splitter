# AGENTS.md — Expense Splitter

Expense Splitter is a [Frontend Mentor](https://www.frontendmentor.io) **Product Challenge**: a group expense-splitting app (groups, flexible splits, multi-currency, balances and settlements) built from a written spec, with no Figma file. It is a multi-session build. Act as a collaborative builder, not a mentor.

**Status:** Phases 1 (design system and app shell), 2 (domain engine), 3 (data layer and authentication) and 4 (groups and dashboards) are done. Phase 5 (currency integration) is done. Phase 6 (expense entry) is built: add, edit and delete, with every split type; optimistic updates are still open. Phase 7 (settlement flow) is done: record payments from suggestions or by hand, partial payments, other currencies, delete, and the "All settled up!" state. Phase 8 (categories and filtering) is done: per-group custom categories, combinable filters in the URL, and a breakdown that follows them. Phase 9 (guest mode and landing page) is built: the landing page, gentle guest prompts and keeping the demo as an account; Turnstile bot protection is built and waits for the hosted keys. Phase 10 (quality pass and launch) is in progress: the deployment guide is in [`docs/deployment.md`](docs/deployment.md), the accessibility audit is done apart from a screen reader run, error states are done, and the performance pass is done apart from optimistic updates (to re-measure on the host). Phase 0 still has the hosting and hosted Supabase project items open; development runs against the local Supabase stack. The phased build plan is in [`ROADMAP.md`](ROADMAP.md).

## Reference material: `design-reference/`

The challenge brief lives in `design-reference/`. Read the relevant file before working on a feature. Don't paraphrase it from memory.

| File | Contents |
|------|----------|
| `design-reference/spec/product-definition.md` | What, who, why; value prop "Split expenses. Settle up. Stay friends." |
| `design-reference/spec/core-requirements.md` | 11 Core + 4 Stretch features with acceptance criteria; light/dark, guest mode, persistence |
| `design-reference/spec/design-challenges.md` | 3 design-it-yourself features: expense entry, group dashboard, settlement flow |
| `design-reference/spec/technical-requirements.md` | Database, auth, currency API, balance math, deployment, performance targets, frontend-only path |
| `design-reference/spec/differentiators.md` | 4 optional enhancements (pick 1-2) |
| `design-reference/guidance/brand-kit.md` | **Design source of truth**: colors, type, spacing, radii, shadows, icons, layout |
| `design-reference/guidance/patterns.md` | UI/UX do's and don'ts |
| `design-reference/guidance/accessibility.md` | WCAG 2.1 AA checklist, plus currency and balance announcements |
| `design-reference/starter/tokens.css` | CSS custom properties, light + dark palettes |
| `design-reference/starter/tailwind.css` | Tailwind v4 `@theme` mapping of the tokens |
| `design-reference/data/sample-groups.json` | Guest seed data: 5 groups, 43 expenses, 6 settlements |
| `design-reference/data/README.md` | Data shape (TypeScript types) and the edge cases the data exercises |
| `design-reference/preview.jpg` | Dark-mode group dashboard concept. A reference, not a pixel spec |
| `design-reference/README-template.md` | Template for the final solution README |
| `design-reference/.env.example` | Env var template (currency API, database, auth) |

## Decisions

**Made:**

- **Path:** full-stack (real database, auth, guest mode)
- **Database and auth:** Supabase (Postgres + Supabase Auth). Protect every table with Row Level Security. The secret key is server-only.
- **Rounding rule:** each share gets the floor of its exact amount, and leftover cents go one at a time to the largest fractional remainders, ties in group member order. For equal splits that means the first members in member order get the extra cent. This reproduces every split in the sample data. Implemented in `lib/money/allocate.ts`.
- **Guest mode uses Supabase anonymous sign-ins.** "Try as Guest" (a form) and `/guest` sign in anonymously **in the browser** (`GuestButton`), because Supabase limits guests per IP address and from the server every visitor would share one; the `openDemo` action then copies the sample groups into the database with `import_groups` (`prepareDemo` in `lib/data/guest.ts`, which also refills a guest with no groups), linking the guest to the first member of each group (Alex, Riley, Mia, Olivia, Jake). Guests and accounts share one schema, one data layer and the same RLS policies. A pg_cron job deletes guests older than 24 hours, cascading to their groups.
- **The hosted Supabase project (`frontend-projects`) is shared with other apps, each in its own schema.** This app's is `expense_splitter`; never create anything in `public`. The user list, sign-in settings, CAPTCHA and migration history belong to the whole project. Sign-ups here carry `APP_TAG` (`lib/auth/app-tag.ts`) in their metadata; the profile trigger acts only on those. It's a label, never a permission, because users can edit their metadata, so the guest cleanup also deletes any expired anonymous user with a profile or group here.
- **Storage limits live in the database** (`enforce_limits`, the `abuse_limits` migration), because anyone can call the Data API directly: guests 15 groups and 200 expenses and payments each, accounts 30 and 2,000, and per group 1,000 expenses, 1,000 payments, 100 members and 50 categories. The 1,000 matches the Data API's row cap: a bigger group would load partially and show wrong balances, so don't raise it without paginating. Limits raise `XL001` with a message for the user; writes pass it on with `limitMessage` (`lib/data/limits.ts`). Updates are granted per column, so a new editable column needs a grant.
- **Multi-table writes go through Postgres functions** so they are atomic (`import_groups`, `create_group`, `create_expense`, `update_expense`, `rename_category`, `delete_category`). A payment is one row, so it's a plain insert or delete through RLS. A deferred constraint trigger rejects any transaction that leaves an expense's splits not summing to its amount.
- **Members are soft-removed** (`group_members.removed_at`), only at a zero balance, so history keeps their name; their rows are never hard-deleted on their own. Member references cascade only when the whole group is deleted (creator only, all balances zero). **A group's currency locks** once it has expenses or settlements (`groups_currency_lock` trigger), because stored rates point at it. Groups are created with `create_group`, which links the first member to the creator.
- **Currency API: [Frankfurter v2](https://frankfurter.dev/)** (European Central Bank reference rates, updated once per working day, no API key). One request (`/v2/rates?base=USD&quotes=...`) returns all supported currencies against USD; any pair is a cross rate from that table. Chosen over the spec's recommended list because there's no key to protect or leak, and it's the source the developer already uses in another project. The base URL is `CURRENCY_API_BASE_URL` (defaults to `https://api.frankfurter.dev/v2`); pointing it at a dead address is how to test the "API down" path.
- **New expenses default to an equal split.** Groups have no split type of their own; the New group page says "Default split: Equal", so the Phase 6 expense form must start each expense as an equal split among all active members.
- **Expense entry (design check-in, Phase 6):** one adaptive form on its own page (`/groups/[groupId]/expenses/new` and `/groups/[groupId]/expenses/[expenseId]/edit`), not a modal or sheet. Amount first, with the currency beside it. Split type is a segmented control (Equal | Exact | % | Shares) under member avatar chips (all active members selected by default), with a live per-person preview. The payer is a single-choice avatar chip row, defaulting to you; one payer per expense. Date, category (last one used in the group) and "Add note" sit in one compact visible row. Layout (revised in Phase 10 from a reference image): from `xl`, "Expense details" beside an "Expense summary" (split type, participants and paid-by tiles, total on a flat `bg-accent-subtle` panel with its group-currency value and the read-back sentence at its foot), and "Who paid and who's in" full width below with the choices on the left, a Participant / Share table with a total on the right, and the split message spanning both underneath; the summary card matches the details card's height, and its tinted total panel (`xl:flex-1`) takes up the difference so there's no empty block; narrower screens stack details, split, summary. The table's total row also sums the typed column (`sumSplitValues`). The summary never repeats the per-person list and has no group tile; no gradients or illustrations, and no tooltips on table headers. Rationale is in `README.md`.
- **Settlement flow (design check-in, Phase 7):** "Record payment" on every settle-up suggestion (yours first, others' too, small debts quietly) opens a `<Dialog>` (sheet on mobile) prefilled with the full amount and today's date, showing both people's balances before → after; a separate "Record a payment" picks any payer and recipient. All validated with `validateSettlement`. Partial payments show "Leaves $X still owed" live and in the confirmation toast, announced via `aria-live`. The amount defaults to the group currency, with an optional other currency plus `<ExchangeRateField>`; the rate is stored per settlement. Group page only (overview nudges link to `#settle-up`). Mistakes: Delete with confirmation in the Activity row, no editing. "All settled up!" becomes a quiet success state (check that draws in, payment count and amount moved), announced to screen readers. Rationale is in `README.md`.
- **Categories and filters (Phase 8):** custom categories are per group (`categories` table), created from the expense form's "New category…" or in group Settings, renamed and deleted there (`rename_category` moves the expenses along; `delete_category` moves them to Other). Custom categories share the tag icon. Filters are a bar above Activity (Category, Date: month presets or a custom range, Member with paid / included / either), kept in the URL, with removable chips and an announced count. The category breakdown follows the filters, and each category links to filter Activity. Balances and settle-up always cover the whole group. A category filter hides payments. Rationale is in `README.md`.
- **Landing and guests (Phase 9):** the landing page's hero is a coded product preview of Trip to Japan (not an image), and the four highlights each show a figure computed from the sample data. Guests see a sidebar card listing what an account keeps, plus one "Want to keep this?" toast after their first saved expense, payment or group. Signing up as a guest keeps the demo (`updateUser` on the anonymous user). Rationale is in `README.md`.
- **Settle-up suggestions come from net balances**, not from direct pairwise debts: the member who owes most pays the member owed most, repeated until everyone is at zero (`suggestSettlements`). Direct debts (`computeDirectDebts`) are only for explaining where a balance comes from. The sample data needs this: Sarah's Birthday Present nets to one debt, Chloe owes Ben $14.37, but its direct debts include "Olivia owes Marcus $35.62" although both are at $0.

**Still open: ask before choosing.** Don't pick one silently. Ask, then record the answer here and in `README.md`.

- **Differentiators** (1-2 of: data viz, debt simplification, smart suggestions, receipt scanning). Note that settle-up suggestions already route through net balances; the debt-simplification differentiator would add a provably minimal set of payments and the before/after view.

## Collaboration

- **Specified features**: implement to the acceptance criteria in `spec/core-requirements.md`.
- **Design-it-yourself features** (expense entry UX, group dashboard, settlement flow): ask clarifying questions before building. The design decisions belong to the developer.
- **Brand kit**: follow `guidance/brand-kit.md`. Don't invent new colors or fonts.
- Record significant product, design and technical decisions in `README.md` as they happen. It follows the `README-template.md` structure.
- Write accessible, semantic, responsive-first code with clean component boundaries.

## Workflow

The build follows the phases in [`ROADMAP.md`](ROADMAP.md). Work one phase or task at a time, and tick off its checkboxes in `ROADMAP.md` as tasks land.

### Git handoff copy (required)

After every implementation, fix or integration, end the response with copy-ready git text, so the developer can create the branch and commit themselves:

- **Branch title**: kebab-case with a type prefix, for example `feat/phase-2-domain-engine`, `fix/jpy-split-rounding`, `chore/setup-vitest`.
- **Commit title**: Conventional Commits style, imperative and at most 72 characters, for example `feat(splits): add shares split calculator`.
- **Commit description**: a summary of what changed and why, written as **a single line with no line breaks**. Separate points with semicolons, not bullets or new lines.

Put each of the three in its own fenced `text` code block, one line each, so each copies cleanly in one click. Example:

````md
**Branch title**
```text
feat/phase-2-domain-engine
```
**Commit title**
```text
feat(domain): add split, balance and settlement engine
```
**Commit description**
```text
Adds integer minor-unit money helpers with per-currency decimals; implements equal, exact, percentage and shares splits with deterministic remainder distribution; computes group balances and pairwise settlement suggestions; covers sample-data edge cases with Vitest.
```
````

### Suggest what's next (required)

After a phase or task is implemented, finish by suggesting the next phase or task from `ROADMAP.md`. Name it, say in a sentence or two why it comes next, and list any decisions or inputs it needs from the developer. Don't start it without a go-ahead.

## Domain rules: money math

These rules come from the spec and the sample data. Getting them wrong produces wrong balances.

- **Currency decimals vary:** JPY has 0 decimal places, USD and EUR have 2. Do the math in integer minor units per currency, not in floating-point dollars.
- **Splits must sum exactly to the expense total.** Leftover cents follow the rounding rule under Decisions. Examples: $24.50 / 4 = 6.13, 6.13, 6.12, 6.12. ¥4,850 / 4 = 1,213, 1,213, 1,212, 1,212.
- **Split types:** `equal` (members can be excluded), `exact` (must sum to the total), `percentage` (must sum to 100%), `shares` (relative weights). A $0 split for one member is valid.
- **Exchange rates are stored per expense and per settlement** (`exchangeRate` to the group's default currency, captured at entry time). Balances use the stored rate, never a re-fetched one. A user override replaces the stored rate (optionally flag it as user-set).
- **Balances:** payer is credited the full amount, each split member is debited their share, all converted to the group currency. Convert an expense's total once (rounding half up) and allocate it across the splits by their original amounts, so converted shares always sum to the converted total. The sum of all balances in a group is always exactly 0. Treat a residual of one minor unit or less as zero (`isSettled`).
- **There is no per-expense "settled" flag.** Settlement state comes only from balances plus recorded settlements. Partial settlements are allowed. A payment is valid only if the payer currently owes money, the recipient is owed money, and the amount is no more than the smaller of the two (`validateSettlement`).
- **Name-only members** (no email or account, for example Dev Okafor in Camping Weekend) take part in splits and balances like anyone else.
- **Currencies:** support at least USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY, INR, MXN (the spec's ten), plus PHP (Philippine peso, added by the developer). The list lives in `lib/money/currencies.ts` and in the `currency_code` domain check in the database; adding one means a migration that replaces that check, the list entry, and the fixtures in `lib/money/rates.test.ts` and `lib/data/rates.test.ts`, and the currency must be one Frankfurter publishes. Format with `Intl.NumberFormat` ($1,234.56, ¥123,456). Never truncate an amount or round it for display.
- **Categories:** Food & Drink, Transport, Accommodation, Housing, Entertainment, Shopping, Utilities, Groceries, Other, plus custom categories.
- **Exchange-rate API:** cache rates (hourly to daily). On failure, fall back to the last cached rate with a "rates may be outdated" notice, and never block expense entry. Fetch on the server only, so the browser never depends on the provider directly.

## Design system essentials

- **Mood:** cool, precise, trustworthy (Linear crossed with Mercury or Ramp). Dark mode is the primary showcase, and both themes are Core.
- **Fonts:** Manrope (UI, weights 400-800) and IBM Plex Mono (every monetary figure, dates, tags). Amounts always use mono with `tabular-nums`. Load the fonts with `next/font` and point `--font-sans` / `--font-mono` at the generated variables, because `tokens.css` refers to the literal family names. Remove Geist.
- **Color:** a single electric-blue accent. `--color-owe` (rose) and `--color-owed` (mint) are for balance direction only, and must always be paired with a sign, icon or text label. Member `avatarColor` is the one place where color pops.
- **Theme:** light by default, dark from `prefers-color-scheme` or `data-theme="dark"` on `<html>`. A manual choice wins. Set `data-theme` from an inline `<head>` script to avoid a flash of the wrong theme.
- **Structure:** hairline borders over shadows. Shadows only on floating surfaces (dropdowns, modals, the settle-up dialog). Tight radii (0.25-0.875rem).
- **Icons:** Lucide, stroke 1.75 set once by `LucideProvider` in `components/providers.tsx`. Decorative icons get `aria-hidden`; icon-only buttons use `IconButton`, which requires a `label`.
- **Layout tokens:** sidebar 16rem, content max 42rem, detail pane 22rem, page max 80rem.
- **Accessibility:** WCAG AA in both themes, visible `:focus-visible`, focus trapped in dialogs, `aria-live` for balance updates and settlement confirmations, natural-language `aria-label`s for amounts, 44px touch targets, `prefers-reduced-motion`.

## Code conventions

- **Where things live:** routes in `app/` (the signed-in or guest app sits in the `(app)` route group, which renders `AppShell`; sign-in, sign-up and password pages in `(auth)`; `auth/confirm` is a route handler; `/guest` is a static page in `(auth)` that auto-submits "Try as Guest"); UI primitives in `components/ui/`; shell in `components/shell/`; dashboard panels in `components/dashboard/`; group forms and settings in `components/groups/`; expense form parts in `components/expenses/`; auth forms in `components/auth/`; seed data in `data/`. Add every new primitive to the dev-only gallery at `/dev/ui`.
- **Data access:** pages and actions read and write through `lib/data/` (server-only: `auth.ts` with `getCurrentUser`/`requireUser`, `groups.ts` with `getGroups`/`getGroup`/`getDefaultCurrency`, the writes `createGroup`/`updateGroupDetails`/`addMember`/`removeMember`/`deleteGroup` and `importGroups`; `expenses.ts` with `createExpense`/`updateExpense`/`deleteExpense`; `settlements.ts` with `createSettlement`/`deleteSettlement`; `categories.ts` with `addCategory`/`renameCategory`/`deleteCategory`; `guest.ts`; `time.ts` with `getNow`; `rates.ts` with `getExchangeRates`), never through a raw Supabase client in a component. Row-to-domain conversion lives in `lib/data/mappers.ts` (pure, tested). Reads are wrapped in React `cache()` so the sidebar, page and metadata share one query per request: `getGroups` loads every group with its members, expenses and settlements, and `getGroup` picks from it. Dashboard figures come from pure read models in `lib/domain/dashboard.ts` (`totalsByCurrency`, `groupCard`, `yourPosition`, `groupSuggestions`, `categoryBreakdown`, `activityFeed`), never from ad hoc math in components. Relative dates use `getNow()`, not `Date.now()` in render. Server actions that write call `requireLiveUser()`, not `requireUser()`: `getClaims()` only checks the token's signature, so a token can outlive its user (the 24-hour guest cleanup, or a local `db:reset`), and every insert would then fail on a foreign key. `requireLiveUser` asks the Auth server and, for a dead session, signs out locally and redirects to `/sign-in?error=session-ended`. Reads keep using `requireUser`, because a dead session can't see any rows anyway. RLS is the backstop, not the only check.
- **Supabase clients:** `lib/supabase/server.ts` (per request, uses `cookies()`), `client.ts` (browser), `proxy.ts` (session refresh and route guards, called from the root `proxy.ts`). Verify the user with `getClaims()`, never `getSession()`. Never use the secret key in request code. Every client passes `db: { schema: DB_SCHEMA }` (`lib/supabase/env.ts`).
- **Schema changes:** add a migration in `supabase/migrations/`, run `npm run db:reset`, regenerate types with `npm run db:types`, and extend `supabase/tests/database.test.sql` (`npm run db:test`) when policies or constraints change. Money columns are `bigint` minor units; rates are `numeric`. Write schema-qualified names (`expense_splitter.groups`), and grant each new table and function explicitly: the schema has no default grants for `authenticated`, and `anon` gets none.
- **Money logic is pure and tested:** `lib/money/` (`units.ts` minor units, conversion and `parseAmount`; `allocate.ts` the rounding rule; `format.ts` with `formatMoney`/`formatMoneySpoken`; `currencies.ts`; `rates.ts` with `parseFrankfurterRates`, `crossRate`, `ratesState`, `parseRate`, `formatRate`) and `lib/domain/` (`types.ts`; `splits.ts` with `computeSplit`; `balances.ts` with `computeBalances`, `suggestSettlements`, `computeDirectDebts`, `summarizeGroup`, `summarizeMember`, `validateSettlement`). All amounts are integer minor units; `lib/sample-data.ts` converts the JSON's major units on load. UI and data code call these, never re-implement the math. Any change here needs a test.
- **Colors:** Tailwind's default palette is removed, so only token utilities exist (`bg-surface`, `text-text-secondary`, `border-border`, `text-owe` ...). Tokens live in `app/styles/tokens.css` and switch themes by themselves, so never use the `dark:` variant.
- **Contrast rules** (measured against the tokens; some are stricter than the brand kit implies):
  - Text on the accent uses `text-bg-primary`, not white. White on the dark-theme accent is only about 3.2:1.
  - In light mode, owe/owed/success text on the `*-subtle` tints is about 4.3:1, so put only large figures (about 18.66px bold or 24px) on tints. Small text and badges go on the plain background.
  - Light-mode `--color-warning` is about 3.7:1 on white, so don't use it for small text. Use it for borders and icons.
  - `text-text-tertiary` fails AA on `bg-bg-tertiary`, so don't use them together.
  - Light-mode owe/owed text is about 4.5:1 on `bg-bg-secondary` (the sidebar) and 4.4:1 on `bg-accent-subtle` (the selected nav item), so small balances there stay `text-text-secondary` with a sign.
- **Money:** every figure goes through `<Amount>` (integer minor units, mono, tabular) or at least the `figures` utility. `variant="balance"` adds the sign and color for owe/owed. `<Amount>` hides the visible figure from screen readers and speaks it in words ("4,850 Japanese yen"), so don't add your own `aria-label`. Show a currency code with `<CurrencyCode>` (an `<abbr>` with the full name).
- **Accessibility checks:** avatar initials take their color from `readableTextColor` (`lib/color.ts`, tested against every palette color), so a new avatar color must keep the test passing. Don't add a heading inside a repeated row (one per expense floods the heading list); label the list with `aria-labelledby` instead. A loading skeleton's container is `role="status" aria-busy="true" aria-label="Loading …"`; an `aria-label` on a plain `div` with no role is invalid. To re-run axe, copy `node_modules/axe-core/axe.min.js` into `public/` temporarily, inject it on each page, and delete it afterwards (eslint would lint it). Turn transitions off while scanning, or theme switches read as false contrast failures.
- **Expense form:** `components/expenses/expense-form.tsx`, on its own pages (`/groups/[groupId]/expenses/new` and `.../[expenseId]/edit`). Defaults, parsing and the live split preview come from `lib/domain/expense-input.ts` (`newExpenseValues`, `editExpenseValues`, `previewSplit`, `parseExpenseForm`, `spentAtFor`) and `lib/domain/categories.ts`; the form and `saveExpenseAction` share them, so the preview and the server never disagree. Every field is controlled and the form submits through `startTransition(() => formAction(formData))`, not `<form action>`, so React's automatic reset never wipes a failed submit. Per-person split values post as `value:<memberId>`. People are picked with `ChoiceChip` and the split type with `SegmentedControl` (`components/ui/`). The "Split between" count lives in the fieldset's `<legend>` (so it's part of the group's name and announced via `aria-live`); a legend can't be a flex item beside other content, so the legend and "Select everyone" float, and the chips clear them. Edit and Delete live in each expanded expense row (`ActivityList editable`; its rows use `content-visibility: auto` so long lists skip off-screen layout, which is why the row's focus ring is inset); deleting is `DeleteExpenseButton`, which moves focus to the Activity heading once the row is gone. `AmountField` (`components/expenses/amount-field.tsx`) is the shared currency-plus-amount input, with the currency's symbol inside (`currencySymbol` in `lib/money/format.ts`); pass `autoFocus="dialog"` inside a `<Dialog>`. Layout: the three cards share one grid whose DOM order is details, split, summary; from `xl` the summary is placed in column 2, row 1 with `col-start`/`row-start`, never with `order`, so visual order changes without changing tab or reading order. Per-person values live in `SplitTable` (a real `<table>` with a `<tfoot>` total; the typed-column total comes from `sumSplitValues` in `lib/domain/expense-input.ts` and is laid out like `ValueInput` so it lines up under the typed numbers). The summary's converted total uses the rate `ExchangeRateField` reports through `onRateChange`. `SelectField` takes an `icon` for a decorative leading icon. Fields take `optional` for a quiet "(optional)" in the label instead of a hint line, and `TextAreaField` takes `maxRows` to grow with its text from `rows` (the note: 1 to 6) in script, so every browser behaves alike; `components/ui/field.tsx` is a client module for that. `ExpenseFormSkeleton` (`components/expenses/expense-page.tsx`) mirrors the form element for element, so keep it in step with layout changes: its `Line` placeholder is one line box of the text it stands for (`h-lh`, pass the text's size and weight), and controls keep their real heights, including the `pointer-coarse` ones.
- **Settle-up:** `components/settlements/settle-up.tsx` is the group page's Settle up card body (suggestions with "Record payment", "Record a different payment", and `AllSettled` with `celebrate` and `payments`). The dialog form is `record-payment-form.tsx`, mounted only while the dialog is open so it never re-checks against new balances. Who can pay whom, the live remainder, balances before and after, and form parsing come from `lib/domain/settlement-input.ts` (`payersOf`, `recipientsOf`, `maxPayment`, `paymentEffect`, `parseSettlementForm`, `isAllSettled`, `settlementTotals`, `paymentSentence`), shared with `recordPaymentAction`, which re-checks against current balances (a payment may overshoot by one minor unit of conversion rounding). `ExchangeRateField` reports its rate through `onRateChange` for previews outside it. Row deletes (expenses and payments) use `ConfirmDeleteButton` (`components/ui/`). The success check animates with the `animate-draw` utility (`app/globals.css`) on a path with `pathLength={1}`.
- **Filters:** `lib/domain/filters.ts` (`parseFilter`, `filterQuery`, `applyFilter`, `matchesExpense`, `matchesSettlement`, `monthPresets`, `describeRange`, `describeFilter`, `filterChips`) is the one source for the URL format and matching; dates compare as UTC days. The group page reads `searchParams` inside its `<Suspense>`, runs `applyFilter` once, and feeds the result to `activityFeed` and `categoryBreakdown`; never pass a filtered group to balance or settle-up code. The bar is `components/dashboard/activity-filters.tsx`: each change calls `router.replace` (no scroll) in a transition, with `useOptimistic` so the select shows the choice at once. Categories come from `lib/domain/categories.ts`: `groupCategories` (predefined, custom A-Z, then any in use), `resolveCategory` (case-insensitive match, `isNew` to save it), `validateCategoryName`. `saveExpenseAction` saves a new custom category before the expense. Category settings are `components/groups/category-settings.tsx`.
- **Landing page:** `app/page.tsx` is fully static: never read the session there. Its figures come from `landingPreview` and `SPLIT_EXAMPLE` (`lib/domain/landing.ts`, tested), rendered by `components/landing/product-preview.tsx` (a container-query layout, `aria-hidden` and `inert`, with a `figcaption` summary) and `components/landing/features.tsx`. Buttons there use `size="lg"`.
- **Bot protection (Turnstile):** Supabase verifies the token (Authentication > Attack Protection holds the secret), so every call that signs someone in passes `captchaToken`: `signInAnonymously`, `signInWithPassword`, `signUp` and `resetPasswordForEmail` (not `updateUser` or `refreshSession`). Forms get it from `useCaptcha` (`components/auth/use-captcha.tsx`): give the form `ref={attach}` and `onSubmit={onSubmit}`, render `field` inside it, and pass the action's result as `resetKey`, because a token is single use. Destructure the hook's result; reading it as `captcha.x` after `ref={captcha.attach}` trips the `react-hooks/refs` lint. Actions read the token with `captchaTokenFrom(formData)` (`lib/auth/captcha.ts`). With no `NEXT_PUBLIC_TURNSTILE_SITE_KEY` the hook does nothing. Deploy the site key before turning CAPTCHA on in Supabase. Map the `captcha_failed` error code to a friendly message.
- **Deploying:** [`docs/deployment.md`](docs/deployment.md) is the runbook. The hosted project is shared, so migrations run in its SQL Editor, not with `db push`. Never run `db push --remote`, `migration repair`, `db pull`, `db reset --remote` or `config push` against it, never run the seed there (it holds the local test account), and don't keep this folder linked (linking also pins local service versions). Don't turn CAPTCHA on until every app in the project sends a token. Auth settings on the hosted project are set in the dashboard.
- **Guest prompts and keeping the demo:** server actions that save a guest's change call `noteGuestChange(user)` (`lib/data/guest.ts`), which sets the `demo-nudge` cookie (`lib/guest-nudge.ts`) to "pending" once. `GuestNudge` (`components/shell/guest-nudge.tsx`, in `AppShell` behind `<Suspense>`) turns "pending" into one toast and marks it "shown"; "kept" (set by `signUp` after keeping a demo) gives the "Account created" toast. Starting a demo or signing out clears the cookie. For an anonymous user, `signUp` calls `updateUser({ email, password, data })` and then `refreshSession()`, because the old access token still says `is_anonymous` until it's reissued. Toasts accept `action: { label, href }`; whatever a toast offers must also be reachable elsewhere.
- **Failed requests:** wrap every form's action as `useActionState(resilient(action), …)` and call row actions through `attempt(() => action(…))` (`lib/action-failure.ts`; `ConfirmDeleteButton` already does). A request that never comes back then becomes the form's `error` with the typed fields returned as `values`, instead of an error screen that loses them. Its messages never promise that nothing changed. Page loads that fail land in `app/(app)/error.tsx` (inside the shell) or `app/error.tsx` / `app/global-error.tsx`, all through `LoadError` (`components/shell/load-error.tsx`, with `retry()` and the error's digest as a reference); `notFound()` under the app renders `app/(app)/not-found.tsx`. Page-level messages use `StatusMessage` (`components/shell/status-message.tsx`).
- **Forms:** server actions with `useActionState`, `noValidate`, and `defaultValue` from the returned `values` (React resets uncontrolled fields after each submit). `useOnDone` (`components/ui/use-on-done.ts`) runs a toast or navigation once per success. A `<select>` returns to its first selected option on that reset, so keep its value in state and put it back in an effect (see `components/groups/new-group-form.tsx`). Validation lives in pure, tested helpers (`lib/domain/group-input.ts`), and actions re-check permissions and balances before writing. Fields take `labelClassName="sm:sr-only"` where a table's column header shows the label; the label stays the accessible name. Server errors keyed by row position are mapped to row keys captured at submit, so they follow rows that are reordered or removed (see `components/groups/new-group-form.tsx`). Every form calls `useFocusFirstError(formRef, state, failed)` (`components/ui/use-focus-first-error.ts`), which focuses the first `aria-invalid` field or else the `FormError` (focusable, `data-form-error`), because the disabled submit button otherwise drops focus to the page. Auth forms get the form ref from `useCaptcha`'s `form`.
- **Exchange rates:** read them with `getExchangeRates()` (server, never throws) inside `<Suspense>` and pass the `RatesState` down; it's `live`, `outdated` (last good table, show the notice) or `unavailable` (ask for the rate). The fetch is a `'use cache'` function tagged `exchange-rates`: `cacheLife('hours')` on success, `'minutes'` on failure, and failures are returned rather than thrown so they're cached too. A rate means "1 unit of the expense currency = rate units of the group currency", 6 significant digits. Forms take the rate from `<ExchangeRateField>` (`components/expenses/`), which posts `exchangeRate` and `exchangeRateOverridden`; give it `key={currency}` so a currency change starts from the live rate, and re-check the rate with `parseRate` in the action. When editing, pass the stored rate as `defaultRate`: it's kept as it is (shown as "Saved with this expense"), never swapped for today's live rate.
- **Security headers** are set for every response in `next.config.ts` (no framing, `nosniff`, referrer policy).
- **Dialogs:** use `<Dialog>` (native `<dialog>`: focus trap, Escape, focus return). Put `data-autofocus` (not `autoFocus`, which React runs on mount, before `showModal()`) on the first field in a form dialog; otherwise focus lands on the Close button.
- **Cache Components:** a page whose content depends on `params` renders it inside `<Suspense>`, because IDs not returned by `generateStaticParams` resolve at request time. The same applies to any client component that reads the pathname (see `components/shell/sidebar.tsx`). Anything that reads the session (every `lib/data` call) must also render inside `<Suspense>`: call it from the component inside the boundary, not from the layout or page body, or the prerender flags it. Group ids are per-user, so pages under `/groups/[groupId]` return a placeholder param that renders `notFound()` (`app/(app)/groups/[groupId]/load-group.ts`).
- **Partial Prefetching and the clock:** `cookies()` can resolve during a runtime prefetch, where `Date.now()` is an error. Supabase's auth client reads the clock, so `createClient()` in `lib/supabase/server.ts` calls `await io()` after `cookies()`. Keep that line.
- **Typed routes:** `PageProps<"/route">` and `LayoutProps` are generated. After adding a route, run `npx next typegen` (or `next dev`) before `tsc`.
- **Dev server for previews:** `.claude/launch.json` defines `next-dev` (`npm run dev` on port 3000). It needs the local Supabase stack running (`npm run db:start`, Docker required).
- **Local Supabase:** the stack uses ports 554xx (API 55421, database 55422, Studio 55423, Mailpit 55424) because another local project holds the default 543xx ports. Don't stop other projects' containers. Auth emails (confirmation, password reset) land in Mailpit at http://127.0.0.1:55424. The local test account is in `supabase/seed.sql`.

## Guest experience

Guests click "Try as Guest" and land on a dashboard seeded from `sample-groups.json`. Each guest is an anonymous Supabase user with their own copy of the sample groups, deleted after 24 hours. Every feature is explorable, and sign-up prompts are gentle with no gating. The submitted live URL points at the guest route (for example `/guest`). The 5 groups are Trip to Japan (mixed USD/JPY/EUR), Apartment 4B (recurring, unequal rent), Office Lunch Crew, Sarah's Birthday Present (nearly settled) and Camping Weekend (5 members, name-only member).

## Stack as it stands

- Node.js 26 LTS (`.nvmrc`), with `@types/node` 26 to match.
- Next.js 16.5.1 (App Router) with React 19.3 and TypeScript. `next.config.ts` enables `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`. Read the bundled docs before using caching or prefetching APIs (see below).
- Tailwind CSS 4.3 is loaded through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, not PostCSS.
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm test` (Vitest 5, single run), `npm run test:watch`, and for the local database `npm run db:start`, `db:stop`, `db:reset` (migrations + seed), `db:test` (pgTAP), `db:types` (regenerates `lib/supabase/database.types.ts`).
- Supabase: `@supabase/ssr` 0.12 and `@supabase/supabase-js` 2.120, with the `supabase` CLI 3.5 as a dev dependency (`npx supabase ...`). Config in `supabase/config.jsonc`.
- Tests: Vitest in a Node environment (`vitest.config.mts`), with `@/` resolved by Vite's built-in `resolve.tsconfigPaths`. Test files are `*.test.ts(x)` next to the code. Add jsdom and React Testing Library when component tests are needed.
- Environment: copy `.env.example` to `.env.local`. For local development the Supabase values come from `npx supabase status`. Only `NEXT_PUBLIC_*` values reach the browser. `SUPABASE_SECRET_KEY` stays server-side. Frankfurter needs no key.

## Repo hygiene

- `design-reference/` is development reference and is gitignored (`/design-reference/` in the root `.gitignore`), so nothing inside it is committed. The challenge expects the spec and guidance **not** to ship in the public repo, while the sample data (`sample-groups.json`) and the tokens **do** ship, because the app consumes them. When wiring them in, copy or move them into the app (for example `data/` and `app/` styles) instead of importing from `design-reference/`.
- Never commit real env files. The root `.gitignore` ignores `.env*` except `.env.example`.
- Tests must not import from `design-reference/`, because it's gitignored and won't exist in CI or on the host. Copy the fixtures into the app first.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
