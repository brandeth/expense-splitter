# AGENTS.md — Expense Splitter

Expense Splitter is a [Frontend Mentor](https://www.frontendmentor.io) **Product Challenge**: a group expense-splitting app (groups, flexible splits, multi-currency, balances and settlements) built from a written spec, with no Figma file. It is a multi-session build. Act as a collaborative builder, not a mentor.

**Status:** Phases 1 (design system and app shell) and 2 (domain engine) are done. Phase 0 still has the hosting, Supabase project and currency API items open. The app shell reads the sample groups directly until the data-access layer lands in Phase 3. The phased build plan is in [`ROADMAP.md`](ROADMAP.md).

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
- **Settle-up suggestions come from net balances**, not from direct pairwise debts: the member who owes most pays the member owed most, repeated until everyone is at zero (`suggestSettlements`). Direct debts (`computeDirectDebts`) are only for explaining where a balance comes from. The sample data needs this: Sarah's Birthday Present nets to one debt, Chloe owes Ben $14.37, but its direct debts include "Olivia owes Marcus $35.62" although both are at $0.

**Still open: ask before choosing.** Don't pick one silently. Ask, then record the answer here and in `README.md`.

- **Currency API** (ExchangeRate-API, Open Exchange Rates, Fixer, FreeCurrencyAPI)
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
- **Currencies:** support at least USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY, INR, MXN. Format with `Intl.NumberFormat` ($1,234.56, ¥123,456). Never truncate an amount or round it for display.
- **Categories:** Food & Drink, Transport, Accommodation, Housing, Entertainment, Shopping, Utilities, Groceries, Other, plus custom categories.
- **Exchange-rate API:** cache rates (hourly to daily). On failure, fall back to the last cached rate with a "rates may be outdated" notice, and never block expense entry. Keep the API key server-side: never put it in a `NEXT_PUBLIC_*` variable.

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

- **Where things live:** routes in `app/` (the signed-in or guest app sits in the `(app)` route group, which renders `AppShell`); UI primitives in `components/ui/`; shell in `components/shell/`; seed data in `data/`. Add every new primitive to the dev-only gallery at `/dev/ui`.
- **Money logic is pure and tested:** `lib/money/` (`units.ts` minor units, conversion and `parseAmount`; `allocate.ts` the rounding rule; `format.ts`; `currencies.ts`) and `lib/domain/` (`types.ts`; `splits.ts` with `computeSplit`; `balances.ts` with `computeBalances`, `suggestSettlements`, `computeDirectDebts`, `summarizeGroup`, `summarizeMember`, `validateSettlement`). All amounts are integer minor units; `lib/sample-data.ts` converts the JSON's major units on load. UI and data code call these, never re-implement the math. Any change here needs a test.
- **Colors:** Tailwind's default palette is removed, so only token utilities exist (`bg-surface`, `text-text-secondary`, `border-border`, `text-owe` ...). Tokens live in `app/styles/tokens.css` and switch themes by themselves, so never use the `dark:` variant.
- **Contrast rules** (measured against the tokens; some are stricter than the brand kit implies):
  - Text on the accent uses `text-bg-primary`, not white. White on the dark-theme accent is only about 3.2:1.
  - In light mode, owe/owed/success text on the `*-subtle` tints is about 4.3:1, so put only large figures (about 18.66px bold or 24px) on tints. Small text and badges go on the plain background.
  - Light-mode `--color-warning` is about 3.7:1 on white, so don't use it for small text. Use it for borders and icons.
  - `text-text-tertiary` fails AA on `bg-bg-tertiary`, so don't use them together.
- **Money:** every figure goes through `<Amount>` (integer minor units, mono, tabular) or at least the `figures` utility. `variant="balance"` adds the sign and color for owe/owed.
- **Dialogs:** use `<Dialog>` (native `<dialog>`: focus trap, Escape, focus return). Put `autoFocus` on the first field in a form dialog; otherwise focus lands on the Close button.
- **Cache Components:** a page whose content depends on `params` renders it inside `<Suspense>`, because IDs not returned by `generateStaticParams` resolve at request time. The same applies to any client component that reads the pathname (see `components/shell/sidebar.tsx`).
- **Typed routes:** `PageProps<"/route">` and `LayoutProps` are generated. After adding a route, run `npx next typegen` (or `next dev`) before `tsc`.
- **Dev server for previews:** `.claude/launch.json` defines `next-dev` (`npm run dev` on port 3000).

## Guest experience

Guests click "Try as Guest" and land on a dashboard seeded from `sample-groups.json`. The data is session-scoped, every feature is explorable, and sign-up prompts are gentle with no gating. The submitted live URL points at the guest route (for example `/guest`). The 5 groups are Trip to Japan (mixed USD/JPY/EUR), Apartment 4B (recurring, unequal rent), Office Lunch Crew, Sarah's Birthday Present (nearly settled) and Camping Weekend (5 members, name-only member).

## Stack as it stands

- Node.js 26 LTS (`.nvmrc`), with `@types/node` 26 to match.
- Next.js 16.5.1 (App Router) with React 19.3 and TypeScript. `next.config.ts` enables `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`. Read the bundled docs before using caching or prefetching APIs (see below).
- Tailwind CSS 4.3 is loaded through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, not PostCSS.
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm test` (Vitest 5, single run), `npm run test:watch`.
- Tests: Vitest in a Node environment (`vitest.config.mts`), with `@/` resolved by Vite's built-in `resolve.tsconfigPaths`. Test files are `*.test.ts(x)` next to the code. Add jsdom and React Testing Library when component tests are needed.
- Environment: copy `.env.example` to `.env.local`. Only `NEXT_PUBLIC_*` values reach the browser. `SUPABASE_SECRET_KEY` and `CURRENCY_API_KEY` stay server-side.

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
