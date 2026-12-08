# Expense Splitter

A group expense-splitting app with multi-currency support, flexible split types, and clear settlement tracking. **Split expenses. Settle up. Stay friends.**

**Challenge:** [Expense Splitter on Frontend Mentor](https://www.frontendmentor.io/challenges/expense-splitter)

**Live URL:** _not deployed yet_

> **Status:** early development. The project is a fresh Next.js scaffold, and the product code hasn't been started yet. This README follows the challenge's `README-template.md` and is filled in as decisions are made. The phased build plan is in [ROADMAP.md](ROADMAP.md).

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
| Fonts | Manrope (UI), IBM Plex Mono (figures) |
| Database | _TBD_ |
| Authentication | _TBD_ |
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

_To be documented._

---

## Development journey

### Session breakdown

| Session | Focus | What I accomplished |
|---------|-------|-------------------|
| 1 | Setup | Scaffolded Next.js, reviewed the challenge brief, wrote the project docs and agent context |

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

_To be documented._

---

## Running locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
|--------|--------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

### Environment variables

Copy `.env.example` to `.env` and fill in the values once the providers are chosen. Never commit `.env`.

| Variable | Description |
|----------|------------|
| `CURRENCY_API_KEY` | Currency conversion API key. Server-side only, never `NEXT_PUBLIC_*` |
| `CURRENCY_API_BASE_URL` | Currency API base URL |
| `DATABASE_URL` | Database connection string (full-stack path) |
| `AUTH_SECRET` | Auth provider secret (full-stack path) |
| `AUTH_URL` | App base URL: `http://localhost:3000` in development, the live URL in production |

---

## Project structure

```
expense-splitter/
├── app/                  # Next.js App Router
├── public/               # Static assets
├── design-reference/     # Challenge brief: spec, brand kit, tokens, sample data (local reference, not shipped)
├── AGENTS.md             # Context and workflow rules for AI coding agents
├── ROADMAP.md            # Phased build plan
└── next.config.ts
```

The challenge brief in `design-reference/` is development reference. The sample data and design tokens will move into the app when the guest experience and theming are built.

---

## Acknowledgments

Built as a [Frontend Mentor Product Challenge](https://www.frontendmentor.io).
