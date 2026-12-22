# Expense Splitter

A group expense-splitting app with multi-currency support, flexible split types, and clear settlement tracking. **Split expenses. Settle up. Stay friends.**

**Challenge:** [Expense Splitter on Frontend Mentor](https://www.frontendmentor.io/challenges/expense-splitter)

**Live URL:** [reygarcia-expense-splitter.vercel.app](https://reygarcia-expense-splitter.vercel.app/) · try it without an account at [/guest](https://reygarcia-expense-splitter.vercel.app/guest)

> **Status:** every Core feature and all three design challenges are built, and the app is live on Vercel. The quality pass (Lighthouse on the live site, a screen reader run, optimistic updates) and a differentiator are still in progress. This README follows the challenge's `README-template.md` and is filled in as decisions are made. The phased build plan is in [ROADMAP.md](ROADMAP.md).

---

## Overview

Expense Splitter helps roommates, travel companions and friend groups log who paid for what, split costs flexibly, and see a clear path to settling up.

**Core features:**

- **Groups:** create groups, add members (including name-only members without accounts), set a default currency
- **Expenses:** log an expense with description, amount, currency, date, category and payer; edit and delete
- **Splits:** equal (with exclusions), exact amounts, percentages and shares, with validation and exact rounding
- **Multi-currency:** 11 currencies (the spec's ten, USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY, INR and MXN, plus the Philippine peso), with live exchange rates from a currency API, the rate stored on each expense and manual override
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
| Currency API | [Frankfurter v2](https://frankfurter.dev/) (European Central Bank rates, no key) |
| Hosting | Vercel (app), Supabase (database and auth) |

---

## Design decisions

These are the product and design choices made where the spec left room for interpretation.

### Expense entry UX

<!-- Fast path vs. advanced split types, mobile vs. desktop, payer and member selection. -->

One adaptive form, not a "quick" mode and a "detailed" mode. The common case (you paid, split equally among everyone) needs only an amount and a description before Save.

- **A page of its own, not a modal.** The form lives at `/groups/[id]/expenses/new` (and `.../edit` for an existing expense). It fills the screen on mobile and uses the full page width on desktop (see the layout below). The patterns guide warns against modals for routine actions, and a page can be linked to, closes with Back, and still works before JavaScript loads.
- **Details beside a live summary, the split below (revised in Phase 10).** On wide screens, "Expense details" sits beside an "Expense summary". The summary shows three tiles (split type, how many people are in, who paid), and a flat accent-tinted panel with the total (and its value in the group currency for a foreign expense), closed by the read-back sentence. "Who paid and who's in" spans the width below: the payer and member chips and split type on the left, and a Participant / Share table with a total row on the right, with the split message spanning both columns underneath, so the two columns end together. The member count shares the "Split between" line ("Split between · 3 of 4 selected"). The summary matches the details card's height, and the tinted total panel takes up any difference (an open note, a rate field), so the two top cards line up without an empty block at the bottom of the summary. The note keeps that difference small: it opens as a single line labelled "Note (optional)" and grows with its text up to six lines, then scrolls, so opening it adds about 35px instead of 85px. The loading skeleton mirrors the form element for element (text placeholders take one line of the real text's size, controls keep their real heights), so nothing shifts when the form arrives; only a chip row that wraps for longer member names can differ. For Exact, % and Shares, each person's input sits in their row of that table, and the total row adds up the typed column too ("115%", "4" shares, "$83.00"), lined up under the inputs, so a mismatch shows where it's typed. On narrow screens the three stack in working order: details, split, then the summary just above Save, since it's a final check. The summary has no controls, so keyboard and reading order follow the page: details, split, summary. This replaced the single 42rem column after comparing it with a reference layout. Left out from the references: a second list of each person's share in the summary (it repeated the table, and a row of names doesn't hold up for groups of 5 to 50), a "Group" tile (it repeated the page header), a gradient and 3D graphic behind the total (the brand keeps one flat accent), and an info tooltip on the table header (hard to reach by touch or screen reader; the split message already explains).
- **Amount first.** The amount is the first and largest field, with the currency picker beside it, starting at the group's currency. The currency's symbol sits inside the field ("$ 84.00"), and the category picker shows the chosen category's icon.
- **Split type is a segmented control** (Equal | Exact | % | Shares), always visible under the member chips and starting on Equal. Switching type keeps the selected members and changes the per-person inputs in place. A live preview shows each share ("$24.50 split 4 ways", then $6.13 / $6.13 / $6.12 / $6.12), and inline errors say what's wrong ("Percentages must add up to 100%. Currently: 95%").
- **Members are avatar chips.** Everyone active is selected by default; tapping a chip leaves that person out, and the count ("3 of 4 selected") is announced.
- **Who paid is a single-choice row of avatar chips**, with you preselected. One payer per expense; "paid by several people" is out of scope.
- **A read-back sentence in the summary** ("You paid ¥4,850, split equally between 4 people.") states what will be saved, which catches the two most common mistakes: the wrong amount and the wrong payer.
- **Details stay visible but light.** Date ("Today"), category and an "Add note" link sit in one compact row. The date defaults to today, the currency to the group's, and the category to the last one used in that group.
- **Add expense is always one tap away.** It's the main button in the group header on wide screens, and a floating button within thumb reach on phones and tablets.
- **Phones get their own layout (Phase 10, from a mockup).** Stacked cards made the form about 2.4 screens long with Save at the very end. Below 768px it's now one list of compact rows in the order you'd say it: how much, what for, who paid, how it's split. The member chips and the share table become one list (tick a person, see or type their share), the summary card goes, and Save stays fixed at the bottom under a sentence that reads the expense back ("You paid $64.00, split equally between 4 people."), which catches a wrong payer or a slipped digit. The page's own header (back, title, group) takes the app bar's place, so the menu is one step further away while adding an expense.
- **Amounts get commas as you type.** "123231" reads "123,231" in every amount field, on phones and desktop, so a slipped digit stands out before saving. The cursor stays with the digit you're editing, and deleting next to a comma removes the digit beside it, so the key never seems stuck.
- **Native where the phone does it better, a sheet where a picture helps.** Amounts bring up the number pad, text uses the normal keyboard and the date row opens the phone's date picker: a web page can't restyle those, and copies would lose paste, cursor control and accessibility for free. Category, payer and currency open a sheet from the bottom instead, because a native list can't show category icons, avatars or a currency's full name. One tap chooses and closes. The group's currency comes first, and there's no search, since there are only eleven. The patterns guide says not to use modals for routine actions such as selecting a category; a one-tap sheet that opens on the current choice is a deliberate, small exception, on phones only. Tablet and desktop keep the native lists and chips.
- **Leaving asks first if something would be lost.** Back, Cancel and the browser's own Back open "Discard this expense?" once anything has been typed or changed; an untouched form just closes. Closing or reloading the tab gets the browser's own warning. Browsers without the Navigation API can't hold their Back button, so there only the page's own links ask.
- **Edit and Delete sit inside each expense's expanded row**, so the list stays quiet until you open an expense. Deleting asks for confirmation; editing opens the same form, filled in.
- **The converted amount leads the rate section.** For an expense or payment in another currency, a box shows what it comes to in the group's currency ("USD equivalent $99.99") in large figures, with the rate, its source and date in small type below and "Edit rate" beside them. The total is what people check; the rate only explains it.
- **Editing never re-rates an expense.** A foreign-currency expense keeps the exchange rate it was saved with ("Saved with this expense"), unless you type a new one, so fixing a typo in the description can't move anyone's balance.
- **Mistakes are explained where they happen.** Split problems read in plain language ("Percentages must add up to 100%. Currently: 96.67%."), and after a failed save, focus goes to the first thing that needs fixing. Nothing typed is lost.

### Group dashboard design

<!-- Information hierarchy, summary vs. detail, behavior across breakpoints. -->

The layout borrows the *arrangement* of a reference dashboard I liked (four figure cards across the top, a wide main column, a narrow side column), not its theme, photos or extra pages. The same frame is used twice:

- **Overview (`/groups`)**, across all groups. Figure cards for net balance, what you owe, what you're owed and your own spending. The main column has your groups as cards, settle-up nudges that involve you, and recent expenses. The side column has spending by category and recent payments.
- **Group dashboard**, revised in Phase 10 from a second reference image so Activity comes first. Under the title, one quiet line says the total spent, the expense count and the members; the four figure cards are gone. The wide column is the activity list, with its count ("13 expenses · 2 payments") beside the heading, so what happened in the group is on screen at load (it used to start about 630px down). The side column starts with your position: one card that says "You are owed" or "You owe" with the figure large and signed, its border in the balance's color, and what you paid and your share beneath. Settle up follows (yours first, each with a "Record" button whose accessible name says the payment in full), then member balances and the category breakdown. The header has Settle up (shown while there's something to settle; it jumps to the card), Add expense and a gear for group settings. On phones the cards stack as your balance, Settle up, Activity, member balances, categories; from `xl` Activity is placed in the first column without changing that reading order. From the reference I left out green settlement rows (green means "owed to you" here and always comes with a sign), colored category icons (the brand keeps color for member avatars), and hiding the filters behind a button.

Decisions inside that frame:

- **Your position comes first.** The first figure is always where *you* stand, because that's the question people open the app with. Totals and history come after.
- **Mixed currencies are never added together.** Overview figures are shown per currency ("+$1,250.00" and "+€40.00" on separate lines), because converting across groups would need a rate nobody agreed to. Within a group, everything is in the group's currency using each expense's stored rate.
- **All-time, not "this month".** The sample data is from 2024, so a monthly view would be empty. Totals cover the group's whole history.
- **Activity rows expand in place** (native `<details>`, so they work with the keyboard and without JavaScript). The row shows what, who paid, when and the original amount. The expanded panel adds the converted amount and rate, the split per person (with percentages or shares), recurrence and notes. Payments between members get their own icon and a "Settlement" badge, so they read differently from expenses.
- **Settle-up nudges, not just numbers.** Suggestions are phrased as sentences ("Jordan Park owes you"), yours first. Debts under one unit (under $1, or ¥100) are left out of the Overview and marked "Small amount, no rush" in the group, following the patterns guide. Recording a payment arrives with the settlement flow.
- **"Settled" is derived, never stored.** A group whose balances are all zero shows "All settled up!" and a "Settled" label in the sidebar. There's no archive switch to forget about.
- **Category breakdown is a ranked list with thin bars**, not a chart: every figure is in text, and the bars are decorative. A richer chart is left for the data-visualization differentiator if it's chosen.
- **Breakpoints.** The side column joins the main column below `xl`. The Overview's figure cards go 4 across on wide screens, 2×2 on phones from 400px, and 1 column below that, so long amounts are never squeezed. Settle-up amounts sit under their sentence whenever the list is narrow (a phone, or the group page's side column; it follows its container, not the screen), and expense names wrap instead of truncating.

### Settlement flow design

<!-- Presenting who owes whom, recording a payment, partial settlements, the "all settled up" state. -->

Settling up is the payoff, so it should feel trustworthy first and satisfying second.

- **Record from the suggestion, confirm in a dialog.** Each suggestion in the group's Settle up card has a "Record payment" button. It opens a dialog (a full-width sheet on phones) with the full amount and today's date filled in, so settling a whole debt takes two taps. Before you confirm, the dialog shows both people's balances before and after ("Jordan −$216.46 → $0.00"), so you can see exactly what the payment does.
- **Any real debt can be recorded, not only yours.** Suggestions between other members get the same button, because name-only members (like Dev Okafor) can't log in to record their own payments. A separate "Record a different payment" button lets you pick any payer and recipient, for money that moved differently from the suggestions. Either way it's checked: you can't pay someone who isn't owed, or pay more than the smaller of the two balances.
- **Partial payments say what's left.** Change the amount and the dialog says "Leaves $196.46 still owed". After saving, the confirmation repeats it ("Jordan paid you $20.00. $196.46 still to go.") and the suggestion updates to the remainder. The result is announced to screen readers.
- **Payments can be in another currency.** The amount starts in the group currency; a currency picker beside it allows another, and then the exchange-rate field appears (live rate, override allowed) with the converted value. The rate is stored with the payment, like an expense's.
- **Small debts stay quiet but settleable.** Amounts under one unit keep their "Small amount, no rush" note and get a smaller Record button, so a group can actually reach zero. The overview never nudges about them.
- **Recording happens on the group page only.** The overview's nudges link to the group's Settle up card, so you see the group's state before money moves.
- **Mistakes are deleted, not edited.** Each payment's expanded row in Activity has Delete, with a confirmation. A payment has only four fields, so recording it again is simpler than an edit that must re-check balances without itself.
- **"All settled up!" is a quiet celebration.** When the last payment brings a group to zero, the Settle up card becomes a success state: a check that draws in (static with reduced motion), "All settled up!", and a summary such as "3 payments · $412.80 moved". It's announced to screen readers. Calm, in keeping with the brand, rather than confetti.

### Other design choices

<!-- Navigation, balance display, landing page, theming, rounding rule for leftover cents. -->

- **Theming:** light and dark follow the OS by default, and a System / Light / Dark toggle saves an override. A tiny inline script applies the saved choice before first paint, so there's no flash, and pages stay fully static because the theme is never read on the server. Switching from one of the controls crossfades the whole page over 300ms with the View Transitions API, and the header's sun/moon turns as it swaps. I chose that over CSS color transitions because a snapshot crossfade changes everything at once, the drawings' gradients included, and costs one composited animation however long the page is, where per-element transitions repaint every element and leave the SVGs snapping. It switches instantly with reduced motion or in browsers without view transitions, and a change of the OS setting never animates.
- **Contrast over the concept image:** measuring the brand tokens showed a few pairings that miss WCAG AA. White text on the dark-theme blue is about 3.2:1, so filled buttons don't sit on that blue: following the reference design, they use a deeper solid blue with white text (`#3D70D9` in dark mode, 4.65:1, hovering to `#2A62D6`; the brand's `#2A62D6` in light mode, 5.5:1). `#3D70D9` is the one color outside the brand kit, taken from the reference. Links, focus rings and accent text keep the bright `#5B8DEF`, and the logo keeps it too, with a white glyph (an icon needs 3:1). The landing header has a sun/moon button that flips between light and dark; the footer's System / Light / Dark control stays as the way back to following the OS. Light-mode owe/owed text on their tinted backgrounds is about 4.3:1, so tints sit only behind large figures, and small badges use a tinted border instead.
- **Navigation:** a group sidebar on wide screens. On narrow screens a top bar opens the same navigation in a drawer.
- **Rounding:** money is stored and computed in whole cents (or whole yen). When a split leaves extra cents, they go to whoever's exact share had the largest fraction, with ties going to group members in order. So $100 split three ways is $33.34, $33.33, $33.33, and every split always adds up to the total exactly.
- **Who pays whom:** settle-up suggestions come from each person's net balance, pairing whoever owes the most with whoever is owed the most. That keeps it to as few payments as people involved, and it matches how the sample groups were settled. For example, Sarah's Birthday Present ends with a single debt, Chloe owes Ben $14.37.
- **Currency conversion:** each expense is converted once with the rate stored at entry time, rounding half up, and then shared out by the original split. ¥4,850 at 0.0067 is exactly $32.495, which becomes $32.50; naive floating-point math would give $32.49.
- **Guest demo:** "Try as Guest" signs the visitor in anonymously and copies the five sample groups into the database for them, with the guest playing the first member of each group (Alex in Trip to Japan). Guests use exactly the same code and security rules as accounts, so everything they try is the real thing. Guest data is deleted after 24 hours. The button is a form, not a link, so link prefetching and crawlers never create guests. `/guest`, the shareable demo link, is a static page that presses that button for you once it has loaded.
- **A read-only preview at `/demo`, alongside the guest demo.** The guest demo needs a sign-in and a bot check, so a screenshot tool (Frontend Mentor's included) or a link preview only ever saw the landing page or the "Opening the demo" screen. `/demo` shows the Overview and all five sample groups straight from the bundled sample data, with no sign-in, no bot check and no database, and the Overview is prerendered at build time. It uses the same dashboard components as the real pages, so it can't drift from them, and you play the first member of each group, like a guest. Its "now" is fixed to the day after the latest sample expense, so dates read as a group in use. Balances, settle-up suggestions, activity and filters all work; anything that would change data (New group, Add expense) leads to the full demo, Add expense straight into the same group, and Record, Edit, Delete and settings are left out. A line across the top says it's a read-only preview. Moving guests to local storage instead was considered and rejected: it would have meant a second data layer for every page and save, with the database's checks rewritten in the browser. The landing page still offers only Sign Up and Try as Guest; `/demo` is a link to share.
- **Bot protection with Cloudflare Turnstile, checked by Supabase.** Anyone can call Supabase's sign-in API with the public key, so a check inside the app alone could be skipped. Instead, Supabase itself requires a Turnstile token for every guest start, sign-in, sign-up and reset email, and the app supplies it. The check runs in Managed mode and is hidden unless Cloudflare wants a click, so most people never see it. It loads only when someone heads for a form (pointer over it, focus inside it, a touch or a submit), never on page load. The landing page has no guest form at all: its Try as Guest buttons link to `/guest`, the "Opening the demo" screen, which runs the check and shows a "Quick check" box only if Cloudflare wants a click. So a visitor who only reads the landing page downloads no Cloudflare script and gets no third-party cookies (Lighthouse's Best Practices had flagged both), and nothing on it moves when the check starts. A click that comes before the token is ready simply waits for it. Locally, with no site key, the check is skipped.
- **One Supabase project, several apps.** The free plan allows two active projects, so this app shares one and keeps everything in its own `expense_splitter` schema. The user list is shared, so sign-ups here are labelled, and the profile trigger and the 24-hour guest cleanup leave the other apps' users alone. The trade-off is that sign-in settings, including the CAPTCHA switch, apply to every app in the project.
- **Abuse limits in the database.** The public key lets anyone call the database's API directly, so limits in the app alone could be skipped. Postgres itself caps what a guest (15 groups, 200 expenses) or an account (30 groups, 2,000 expenses) can store, fixes who owns a group, and deletes expired guests however they signed in. Testing this also showed that the API returns at most 1,000 rows per list, so a bigger group would have shown wrong balances; a group now stops at 1,000 expenses. Guest sessions start in the browser, so Supabase's limit applies to each visitor instead of to the whole site.
- **Data integrity in the database:** money is stored as whole cents (or yen), and the database itself refuses an expense whose splits don't add up to its amount, or a payment between members of different groups. Row Level Security means every query only ever sees the signed-in person's groups.
- **Balances never rely on color alone:** every balance shows a +/- sign, and optionally a direction arrow, alongside the owe/owed color.
- **Sidebar balances stay neutral:** in light mode the owe/owed colors measure about 4.5:1 on the sidebar background and 4.4:1 on the selected item, just under AA for small text. So the sidebar shows your balance per group in the secondary text color with its sign, and screen readers hear "you're owed $216.46".
- **Avatar initials always reach 4.5:1.** Each initial takes near-black or white, whichever contrasts more with the member's color. The sample data's indigo is a mid-tone where neither quite gets there (4.35:1 and 4.47:1), so it gets pure black instead (4.7:1). A test checks every palette color.
- **After a failed submit, focus goes to the problem:** the first field with an error, or the form's error message when no single field is to blame. Otherwise the submit button, briefly disabled while saving, would drop keyboard and screen-reader users back to the top of the page.
- **Accessibility audit (Phase 10):** axe found no issues on any page in either theme after these fixes: landing, sign-in and sign-up, all five groups with every row expanded, settings, the forms with errors showing, and the payment dialog and phone navigation open. A keyboard-only run covered adding an expense, recording a payment and the dialogs (focus stays inside and returns on close). At phone width with touch emulation, every control is at least 44px. At the equivalent of 200% zoom, nothing scrolls sideways and the dialog scrolls within itself. Reduced motion turns animations off. The expanded expense rows label their split list instead of adding a heading each, so the heading outline stays short.
- **Error states (Phase 10):** a request that never comes back (a dropped connection, or a server failure it didn't report) used to replace the whole page with an error screen and lose what was typed. Every form's action and every row's Delete now goes through `resilient` / `attempt` (`lib/action-failure.ts`), so the failure becomes the form's own message, focused and announced, with every field kept. A dropped connection says "We couldn't reach the server. Check your connection, then try again."; anything else says something went wrong on our side. Neither promises that nothing changed, because a connection can drop after the server has done the work. Validation problems stay the server's own specific messages. A page that fails to load shows "This page didn't load" (or "You're offline") inside the app with Try again, a way back and a reference that matches the server log, never the raw error. A missing or someone else's group gets "We couldn't find that" inside the app, and an unknown address gets a "Page not found" page.
- **Performance (Phase 10):** measured on a local production build. Layout shift (CLS) is 0.008 or less on every app page at desktop width and 0 on phones; the one small shift is the guest card in the sidebar, which can't be reserved before the session is known. With 166 expenses in one group, the group page's largest paint is about 1.1 s, and adding an expense takes about 0.6 s from the click to the group page showing it with new balances (targets: 3 s and 1 s). Each activity row renders its expanded details inside a `<details>`, so long lists are large (about 16,000 elements for 166 rows). Rows off screen skip layout and paint (`content-visibility: auto`), which cut a full relayout from about 20 ms to 2 ms and opening 20 rows from 33 ms to 10 ms, with no visible change. Their focus ring is drawn inside the row so it isn't clipped.
- **Group settings live on their own page,** behind a Settings button on the group, so the dashboard stays focused on money. On wide screens the details form sits beside a rail with a group summary (members, total spent, your balance, currency, created date), quick actions and the danger zone, and members get a full-width table with each person's balance and why they can or can't leave yet. Narrow screens stack the same panels in reading order, with the danger zone last and members as a list. Adding a member opens a short dialog; "Settle up" goes to the dashboard's suggested payments until the settlement flow lands. Section icons use the accent tint rather than the gradient in the reference image, to stay within the single-accent brand.
- **A group's currency locks once it has expenses or payments.** Every stored exchange rate points at the group currency, so changing it later would silently change history. The database enforces the lock; the form shows why the field is disabled.
- **Members leave, they aren't deleted.** A member can be removed only when their balance is zero. They disappear from the group and from new splits, but past expenses still show their name, so history and balances never change. You can't remove yourself.
- **Deleting a group** is for its creator, only when every balance is zero, behind a confirmation dialog. It removes the group's expenses and payments too.
- **Sessions that outlive their account end politely.** A guest deleted by the 24-hour cleanup (or any account removed while signed in) can still hold a valid-looking session for a while. Before any change is saved the app confirms the account still exists, and if not, signs the visitor out with a short explanation instead of showing an error. "Try as Guest" from such a session starts a fresh demo.
- **Exchange rates come from Frankfurter** (European Central Bank reference rates, no API key). The server fetches every supported currency against the dollar in one request, caches it for about an hour, and works out any other pair from that table. Its first answer after a quiet spell can take 7-10 seconds, so each attempt waits up to 10 seconds and a timeout or server error gets one retry, all within 15 seconds, rounded to 6 significant digits. The browser never talks to the provider.
- **Rates never block entry.** If a refresh fails, the app keeps using the last rates it fetched and says "Rates may be outdated" with when they were last updated. If it has none at all, the rate field asks for the rate you used instead, and you can still save.
- **You can set your own rate,** for example what your card actually charged. The expense keeps that rate and remembers it was set by hand. ECB rates are published once per working day, so the field shows which day the live rate is from.
- **Converted amounts sit under the original.** A yen expense in a dollar group shows ¥8,340 with $55.88 beneath it, and the expanded row shows the rate used ("1 JPY = 0.0067 USD"). Currency codes are abbreviations with the full name for screen readers and on hover, and screen readers hear amounts as words ("8,340 Japanese yen, which is 55.88 US dollars").
- **New groups** start with you as the first member. Other people need only a name; an email is optional, because name-only members take part in splits like anyone else.
- **Creating a group is one page:** the details beside a live setup summary (currency, default split, member count) and a checklist that ticks itself as you fill the form in, then the members table. The checklist is a status display, not checkboxes to click.
- **Member order can be changed while creating a group,** by dragging a row's handle or by focusing it and pressing the up and down arrow keys (each move is announced to screen readers). Order matters: when a split leaves a spare cent, it goes to people earlier in the list. If a submit fails, each error stays with the person it belongs to even after rows are moved.
- **The landing page leads with people, then shows the product.** The hero is an illustration of three friends splitting a ₱2,400.00 dinner three ways, under the headline "Split expenses. Settle up. Stay friends." Then come How it works (create a group, add expenses, settle up, each with a small drawing), "Know who owes what" with a miniature Trip to Japan dashboard drawn in HTML from the sample data (hidden from screen readers, with a one-sentence summary instead), the four highlights (split any way, any currency, fewer payments, see where it goes), each with a real figure worked out by the app's own code ($100.00 ÷ 3, ¥8,340 → $55.88, 6 debts → 3 payments, and the top category's share), "Pick a demo group", an FAQ, and a closing call to action. The layout follows a reference mockup, but its purple is swapped for the brand's electric blue: the drawings are inline SVG whose colors are mixed from the theme tokens, so they follow light and dark and cost no image download. In the dark theme the small step and call-to-action drawings get lighter fills, lit from the top, plus a gold coin, so they glow against the dark band instead of sinking into it. Skin, hair and food keep their own colors. The hero also enters on load: the headline slides up without fading (it's the largest text, and fading it would delay its first paint), then the text and buttons fade up in turn. The drawing has its own entrance: the backdrop and table appear, the three friends sit down one after another, rising from behind the table, the cups and pizza settle, and the receipt pops out of its tail like the bill arriving. Then the dinner scene comes alive for the rest of the first five seconds, each friend starting as they land (each friend leans with their whole body and the head follows a beat later, nodding or tilting from the base of the neck, phone hands scroll, the receipt floats, then the sparks pop) and settles back to its still pose, because motion that plays on its own for longer than five seconds would need a pause control (WCAG 2.2.2). Hovering the drawing keeps it moving and pops the sparks again; on leave, each part finishes its swing instead of snapping back. With reduced motion it stays still. How it works plays once when it scrolls into view: each step rises in, the dashed arrow to the next draws itself like a trail, and the last step's tick draws in; "Know who owes what" fills in the same way: the product card rises, then its panels and their rows one after another, with the heading, text and checklist a beat behind (on phones, where the text sits above the card, each part plays as it scrolls in); the four highlights follow, each card rising in left to right with its example figure filling in last (the split's shares one by one, the converted amount, the payment count, the category bar growing like a meter); the FAQ's questions rise in quickly, 50ms apart, because the header's FAQ link lands there and nobody should wait on it; the closing band fades up. FAQ answers also slide open and shut, the one closing and the one opening moving together, while the plus turns into a minus. They stay native `<details>`, so the keyboard, screen readers and find-in-page work as before. Browsers without `interpolate-size` fade the answer in and snap to its height. With reduced motion or without JavaScript nothing is hidden, and if the script never runs the content shows after 2.5 seconds anyway. The page is fully static, and both calls to action ("Try as Guest" and "Sign Up") sit in the hero and again at the end.
- **"Pick a demo group" opens the demo where you choose.** Three cards (Trip to Japan, Apartment 4B, Office Lunch Crew), each a link to `/guest?group=…`, start the guest demo and land straight in that group instead of the overview; a visitor who already has a demo lands there too. They're links rather than forms because the guest page is static and starts nothing until it's open in a browser, so prefetching or a link preview never creates a guest; they're also `nofollow`. The server only matches the key against a fixed list and finds the guest's own copy by name, so a renamed or deleted group (or an unknown key) just opens the overview. The scenes are drawn for the evening: in the dark theme they keep their night colors, the sky is dropped and the card takes the scenes' navy (a touch of the accent mixed into the surface, as in the mockup), so the clouds melt into it. In the light theme a night scene on a white card looked heavy, so the backdrop turns to day: a pale sky, then clouds, hills and silhouettes in blue tints mixed from the accent, deeper the nearer they stand, and the silver keys go a few steps deeper so they don't fade into the sky. People, the train, the building and the props keep their colors in both themes. They fill the top of the card edge to edge. They're inline SVG, like the hero, so they come alive when you hover a card (or focus its link): the cherry branch sways from its root while each blossom turns and the petals drift, the three friends lean and the train edges forward; the keys swing from their ring, the tenant sways and the plant's leaves move; the lunch friends nod while their chopsticks dip into the bowls, and the sparks pulse. Each part pivots where it attaches, so nothing comes loose, and on leave each finishes its swing instead of snapping back. Nothing moves until you hover, so it can loop for as long as you do; with reduced motion the scenes stay still. The card itself stays put and only its border turns blue. Inline drawings cost about 16KB more of compressed HTML than images would, the price of animating them.
- **Sign-up prompts for guests stay quiet.** The sidebar card says the demo resets after a day and lists what an account keeps. A guest's first saved expense, payment or group adds one "Want to keep this?" toast with a link to sign up; it never comes back, and nothing is gated. Toasts with a link stay for 10 seconds and pause while hovered or focused, and the link is always in the sidebar too.
- **A guest who signs up keeps their demo.** Sign-up adds an email and password to the guest's anonymous account instead of creating a new one, so every group and change stays, and the 24-hour cleanup (which only removes anonymous users) skips it. The page says "Keep your demo" for guests, and the app confirms with "Account created" afterwards. To start fresh instead, leave the demo first.
- **New expenses split equally by default.** Groups don't store a split type; each expense picks its own, starting from equal (the quickest case), with exact amounts, percentages and shares a step away.
- **Filters sit in a bar above Activity:** Category, Date (each month with activity, or a custom range) and Member (paid, included, or either). They combine, so "Food & Drink in March 2024 paid by you" is three choices. Each active filter shows as a removable chip with "Clear all", and "Showing 1 of 13 expenses" is announced to screen readers. Filters live in the URL, so Back and a shared link keep them. On phones the row scrolls sideways instead of pushing the list down.
- **The category breakdown follows the filters,** with a note saying what it covers, so "Food & Drink in March" has a total. Clicking a category in the breakdown filters Activity to it (click again to undo). Balances and Settle up always cover the whole group, whatever is filtered. Payments have no category, so a category filter hides them and says so; date and member filters keep the payments that match.
- **Custom categories belong to the group,** so everyone in it shares them. The expense form's category list ends with "New category…", which turns into a text field, and the category is saved with the expense. A name that differs only in case from an existing one ("coffee" when there's a "Coffee") reuses it. Group Settings has a Categories section to add, rename (the expenses follow) or delete them (their expenses move to Other, after a confirmation). The nine built-in categories can't be changed.
- **Custom categories share one tag icon,** like Other, with the name beside it. The patterns guide asks for subtle indicators, and a single icon needs no picker.

---

## Development journey

### Session breakdown

| Session | Focus | What I accomplished |
|---------|-------|-------------------|
| 1 | Setup and design system | Scaffolded Next.js, reviewed the challenge brief, wrote the project docs, agent context and roadmap; chose full-stack with Supabase; set up Vitest and env template; built the design system, theming and app shell; built and tested the money engine (splits, rounding, balances, settle-up suggestions) |
| 2 | Data layer and accounts | Designed the Postgres schema with Row Level Security and database tests; added sign-up, sign-in, sign-out and password reset; protected routes; built the guest demo on anonymous sign-ins; moved the app from the bundled sample data to the database |
| 3 | Groups and dashboards | Designed the Overview and group dashboards from a reference layout; built read models for totals, settle-up nudges, category breakdown and activity; added creating groups, editing details, adding and removing members and deleting groups, with a currency lock and soft member removal in the database |
| 4 | Currency integration | Chose Frankfurter for exchange rates; added server-side fetching with hourly caching and an outdated/unavailable fallback; built the exchange rate field with a manual override; showed converted amounts and rates on the dashboard; made amounts and currency codes read naturally to screen readers |

<!-- Initial approach vs. final, decisions reconsidered, and surprises go here as the build progresses. -->

---

## AI collaboration reflection

<!-- How AI was used, what worked, what I learned, and where I pushed back. Agent context lives in AGENTS.md. -->

_To be documented._

---

## Differentiators

<!-- Pick 1-2: interactive data visualization, debt simplification, smart expense suggestions, receipt scanning with AI. -->

Two, planned in Phase 12 of [ROADMAP.md](ROADMAP.md):

1. **Debt simplification.** Settle-up suggestions already pair whoever owes most with whoever is owed most, which is close to minimal but not always minimal. The plan finds the most groups of people whose balances cancel out and settles each group on its own, which gives the fewest payments, and shows the debts before and after simplifying. It comes first because it builds on what's there and makes the app's "fewest payments" wording true.
2. **Interactive spending charts:** spending over time, by category, by member and balance history, following the Activity filters.

An **AI assistant** is also planned, in Phase 14: a chat that answers questions about your groups, then prepares new groups, expenses and payments for you to confirm. Three decisions are made. It reads through the app's own functions, so it never does money math. It never saves anything itself, because a misread amount in a shared ledger affects everyone. And it runs on the Vercel AI Gateway's free tier, with daily message caps, because the demo is public.

Approach and lessons will be added as they're built.

---

## Self-assessment

<!-- Fill in before submission: ratings, Lighthouse scores (targets: Performance > 85, Accessibility > 90, Best Practices > 90), strengths, areas for improvement. -->

_To be completed before submission._

---

## Known limitations

- Where sign-up needs email confirmation (the hosted project), a guest who keeps their demo stays a guest until they click the link, so a guest who waits more than a day after starting the demo loses it to the cleanup first.
- A guest who keeps their demo still plays the sample member (Alex Chen in Trip to Japan) in the demo groups; their account name only shows in the menu and in new groups.
- Sign-in, sign-up and password reset run on the server, so Supabase probably counts every visitor towards one shared limit (30 requests per 5 minutes). Fine at portfolio traffic; a busier site would forward each visitor's address.
- Bot protection is built but only works once the hosted project has a Turnstile widget (see [`docs/deployment.md`](docs/deployment.md)). While CAPTCHA is on, sign-ins fail on Vercel preview addresses unless they are added to the widget.
- Supabase's built-in email sender only reaches the project's own team, two emails an hour. Sign-up works without it (email confirmation is off), but password-reset emails reach other people only once a custom SMTP provider is set up.
- A long activity list is all on one page. It stays quick (see Performance above), but Lighthouse may still flag its size for a group with hundreds of expenses; paging it belongs with the Phase 11 activity feed.
- A guest's sidebar card arrives a moment after the rest of the sidebar and nudges the account area up (a layout shift of about 0.008), because the shell can't know before the session loads whether to reserve room for it.
- The last good exchange-rate table is kept in the server's memory. On a fresh serverless instance during a provider outage there may be none, so the rate field asks for the rate by hand instead of showing an outdated one.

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
| `npm run demo:record` | Record the product walkthrough video (see below) |
| `npm run demo:thumbnail` | Render the video's 1920×1080 thumbnail |

### Recording the demo video

`npm run demo:record` drives the app with Playwright through a scripted walkthrough and saves a 1920×1080 H.264 MP4 in `demo/output/` (gitignored), ready for LinkedIn or a README. It needs ffmpeg on the PATH and the production build on port 3001 against the local stack:

```bash
npm run db:start
npm run build && npm run start -- -p 3001
npm run demo:record                          # the full take, about 90 seconds
npm run demo:record -- --scene settle-up     # one scene (comma-separate several)
npm run demo:record -- --speed 3             # a quick check of the timing
npm run demo:record -- --link your.app.url   # the address on the end card
npm run demo:thumbnail                       # demo/output/thumbnail.png (--theme light for a light one)
```

The take is 1440×810 CSS pixels at 4/3 scale, in dark mode. Frames come from Chrome's DevTools screencast as high-quality JPEGs and ffmpeg encodes them, because Playwright's built-in recorder compresses small text into a blur. A visible cursor, click ripples and large captions (videos in a feed autoplay muted) are drawn by an overlay that exists only in the recording browser. Scenes live in `demo/scenes/`: landing, the Trip to Japan group, adding a yen expense split by shares, filters, a partial payment and "All settled up!", the theme switch, and an end card. The thumbnail is laid out on the landing page itself, so it uses the real fonts and tokens, beside a fresh screenshot of the Trip to Japan group page.

### Environment variables

Copy `.env.example` to `.env.local` and fill in the values. Never commit `.env.local`.

| Variable | Description |
|----------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. Safe in the browser, because Row Level Security protects the data |
| `SUPABASE_SECRET_KEY` | Supabase secret key for seeding and admin tasks. Server-side only |
| `NEXT_PUBLIC_SITE_URL` | App base URL for auth redirects: `http://localhost:3000` in development, the live URL in production |
| `CURRENCY_API_BASE_URL` | Optional. Exchange-rate API base URL, defaults to `https://api.frankfurter.dev/v2`. Frankfurter needs no key. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional. Cloudflare Turnstile site key for bot protection. Leave empty locally. Its secret key goes in Supabase, never here |

Deploying (hosted Supabase, migrations, auth settings, Vercel, Turnstile) is covered step by step in [`docs/deployment.md`](docs/deployment.md).

---

## Project structure

```
expense-splitter/
├── app/                  # Next.js App Router (routes, global styles, tokens)
├── components/           # UI primitives, app shell, dashboards, group forms, auth forms, theme toggle
├── data/                 # Sample groups for the guest experience
├── demo/                 # Playwright script that records the walkthrough video
├── lib/                  # Money engine, domain and dashboard logic, data access (lib/data), Supabase clients, auth actions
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
