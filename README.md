# Expense Splitter

A group expense-splitting app with multi-currency support, flexible split types, and clear settlement tracking. **Split expenses. Settle up. Stay friends.**

**Challenge:** [Expense Splitter on Frontend Mentor](https://www.frontendmentor.io/challenges/expense-splitter)

**Live URL:** _not deployed yet_

> **Status:** early development. The design system, app shell, money engine, database and accounts are in place (Phases 1-3); the group dashboard and expense features come next. This README follows the challenge's `README-template.md` and is filled in as decisions are made. The phased build plan is in [ROADMAP.md](ROADMAP.md).

---

## Overview

Expense Splitter helps roommates, travel companions and friend groups log who paid for what, split costs flexibly, and see a clear path to settling up.

**Core features (planned):**

- **Groups:** create groups, add members (including name-only members without accounts), set a default currency
- **Expenses:** log an expense with description, amount, currency, date, category and payer; edit and delete
- **Splits:** equal (with exclusions), exact amounts, percentages and shares, with validation and exact rounding
- **Multi-currency:** live exchange rates from a currency API, with the rate stored on each expense and manual override
- **Balances and settle-up:** per-member net balances, pairwise settlement suggestions, partial settlements
- **Categories and filtering:** by category, date range and member, with a spending breakdown
- **Light and dark themes:** follow the OS setting, with a manual toggle and no flash on load
- **Landing page and guest mode:** "Try as Guest" opens a demo seeded with 5 groups and 43 expenses

### Tech stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 + design tokens from the brand kit |
| Icons | Lucide |
| Fonts | Manrope (UI), IBM Plex Mono (figures) |
| Database | Supabase (Postgres with Row Level Security) |
| Authentication | Supabase Auth (email and password; anonymous sign-ins for the guest demo) |
| Testing | Vitest |
| Currency API | _TBD_ |
| Hosting | _TBD_ |

---

## Design decisions

These are the product and design choices made where the spec left room for interpretation.

### Expense entry UX

<!-- Fast path vs. advanced split types, mobile vs. desktop, payer and member selection. -->

_To be documented._

### Group dashboard design

<!-- Information hierarchy, summary vs. detail, behavior across breakpoints. -->

_To be documented._

### Settlement flow design

<!-- Presenting who owes whom, recording a payment, partial settlements, the "all settled up" state. -->

_To be documented._

### Other design choices

<!-- Navigation, balance display, landing page, theming, rounding rule for leftover cents. -->

- **Theming:** light and dark follow the OS by default, and a System / Light / Dark toggle saves an override. A tiny inline script applies the saved choice before first paint, so there's no flash, and pages stay fully static because the theme is never read on the server.
- **Contrast over the concept image:** measuring the brand tokens showed a few pairings that miss WCAG AA. White text on the dark-theme blue is about 3.2:1, so buttons use the page background color for text (5:1 or better in both themes). Light-mode owe/owed text on their tinted backgrounds is about 4.3:1, so tints sit only behind large figures, and small badges use a tinted border instead.
- **Navigation:** a group sidebar on wide screens. On narrow screens a top bar opens the same navigation in a drawer.
- **Rounding:** money is stored and computed in whole cents (or whole yen). When a split leaves extra cents, they go to whoever's exact share had the largest fraction, with ties going to group members in order. So $100 split three ways is $33.34, $33.33, $33.33, and every split always adds up to the total exactly.
- **Who pays whom:** settle-up suggestions come from each person's net balance, pairing whoever owes the most with whoever is owed the most. That keeps it to as few payments as people involved, and it matches how the sample groups were settled. For example, Sarah's Birthday Present ends with a single debt, Chloe owes Ben $14.37.
- **Currency conversion:** each expense is converted once with the rate stored at entry time, rounding half up, and then shared out by the original split. ¥4,850 at 0.0067 is exactly $32.495, which becomes $32.50; naive floating-point math would give $32.49.
- **Guest demo:** "Try as Guest" signs the visitor in anonymously and copies the five sample groups into the database for them, with the guest playing the first member of each group (Alex in Trip to Japan). Guests use exactly the same code and security rules as accounts, so everything they try is the real thing. Guest data is deleted after 24 hours. The button is a form, not a link, so link prefetching and crawlers never create guests. `/guest` does the same for the shareable demo link.
- **Data integrity in the database:** money is stored as whole cents (or yen), and the database itself refuses an expense whose splits don't add up to its amount, or a payment between members of different groups. Row Level Security means every query only ever sees the signed-in person's groups.
- **Balances never rely on color alone:** every balance shows a +/- sign, and optionally a direction arrow, alongside the owe/owed color.

---

## Development journey

### Session breakdown

| Session | Focus | What I accomplished |
|---------|-------|-------------------|
| 1 | Setup and design system | Scaffolded Next.js, reviewed the challenge brief, wrote the project docs, agent context and roadmap; chose full-stack with Supabase; set up Vitest and env template; built the design system, theming and app shell; built and tested the money engine (splits, rounding, balances, settle-up suggestions) |
| 2 | Data layer and accounts | Designed the Postgres schema with Row Level Security and database tests; added sign-up, sign-in, sign-out and password reset; protected routes; built the guest demo on anonymous sign-ins; moved the app from the bundled sample data to the database |

<!-- Initial approach vs. final, decisions reconsidered, and surprises go here as the build progresses. -->

---

## AI collaboration reflection

<!-- How AI was used, what worked, what I learned, and where I pushed back. Agent context lives in AGENTS.md. -->

_To be documented._

---

## Differentiators

<!-- Pick 1-2: interactive data visualization, debt simplification, smart expense suggestions, receipt scanning with AI. -->

_Not chosen yet._

---

## Self-assessment

<!-- Fill in before submission: ratings, Lighthouse scores (targets: Performance > 85, Accessibility > 90, Best Practices > 90), strengths, areas for improvement. -->

_To be completed before submission._

---

## Known limitations

- Guests can't yet turn their demo into an account and keep its data; signing up starts a fresh account (planned for Phase 9).
- Guest sign-ins are rate-limited by Supabase but not yet protected by a CAPTCHA (planned before launch).

---

## Running locally

Requires Node.js 26 LTS (pinned in `.nvmrc`) and Docker (for the local [Supabase](https://supabase.com) stack).

```bash
npm install
npm run db:start             # local Supabase: Postgres, Auth, Studio, Mailpit
cp .env.example .env.local   # then fill in the Supabase values from `npx supabase status`
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Try as Guest**, or sign in with the local test account listed in `supabase/seed.sql`. The local stack runs on ports 554xx: Studio at http://127.0.0.1:55423, and emails (sign-up confirmation, password reset) are caught by Mailpit at http://127.0.0.1:55424.

| Script | What it does |
|--------|--------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run the unit tests in watch mode |
| `npm run db:start` / `db:stop` | Start or stop the local Supabase stack |
| `npm run db:reset` | Rebuild the local database from the migrations and `supabase/seed.sql` |
| `npm run db:test` | Run the database tests (Row Level Security, constraints) |
| `npm run db:types` | Regenerate `lib/supabase/database.types.ts` from the local schema |

### Environment variables

Copy `.env.example` to `.env.local` and fill in the values. Never commit `.env.local`.

| Variable | Description |
|----------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. Safe in the browser, because Row Level Security protects the data |
| `SUPABASE_SECRET_KEY` | Supabase secret key for seeding and admin tasks. Server-side only |
| `NEXT_PUBLIC_SITE_URL` | App base URL for auth redirects: `http://localhost:3000` in development, the live URL in production |
| `CURRENCY_API_KEY` | Currency conversion API key. Server-side only, never `NEXT_PUBLIC_*` |
| `CURRENCY_API_BASE_URL` | Currency API base URL |

---

## Project structure

```
expense-splitter/
├── app/                  # Next.js App Router (routes, global styles, tokens)
├── components/           # UI primitives, app shell, auth forms, theme toggle
├── data/                 # Sample groups for the guest experience
├── lib/                  # Money engine, domain types, data access (lib/data), Supabase clients, auth actions
├── supabase/             # Local stack config, migrations, seed and database tests
├── proxy.ts              # Session refresh and route protection
├── design-reference/     # Challenge brief: spec, brand kit, tokens, sample data (local reference, not shipped)
├── .env.example          # Environment variable template
├── .nvmrc                # Node.js version (26 LTS)
├── AGENTS.md             # Context and workflow rules for AI coding agents
├── ROADMAP.md            # Phased build plan
├── next.config.ts
└── vitest.config.mts
```

The challenge brief in `design-reference/` is development reference. The sample data (`data/`) and design tokens (`app/styles/tokens.css`) have been copied into the app.

---

## Acknowledgments

Built as a [Frontend Mentor Product Challenge](https://www.frontendmentor.io).
