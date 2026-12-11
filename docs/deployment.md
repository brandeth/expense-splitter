# Deployment guide

How to put Expense Splitter online: a hosted Supabase project for the database and sign-ins, Vercel for the app, and Cloudflare Turnstile to keep bots out of the guest demo.

Do the parts in order. Each one ends with a quick check so you know it worked before moving on.

| Part | What you do | Time |
|------|-------------|------|
| [1](#part-1-create-the-hosted-supabase-project) | Create the hosted Supabase project | 5 min |
| [2](#part-2-push-the-migrations) | Push the database migrations | 5 min |
| [3](#part-3-auth-settings) | Set the sign-in settings | 5 min |
| [4](#part-4-deploy-to-vercel) | Deploy to Vercel | 10 min |
| [5](#part-5-cloudflare-turnstile) | Create a Turnstile key and switch on bot protection | 10 min |
| [6](#part-6-test-in-incognito) | Test the live site in incognito | 5 min |

You need free accounts on [Supabase](https://supabase.com), [Vercel](https://vercel.com) and [Cloudflare](https://dash.cloudflare.com/sign-up). The code is already on GitHub.

> **Keep secrets out of the repo.** The database password and every secret key go in a password manager and in the host's settings, never in a committed file or a chat. The only values that are safe in the browser are the ones that start with `NEXT_PUBLIC_`.

---

## Part 1: Create the hosted Supabase project

1. Open the [Supabase dashboard](https://supabase.com/dashboard) and choose **New project**.
2. Fill in:
   - **Name:** `expense-splitter`
   - **Database password:** choose **Generate a password**, then save it in your password manager. You'll need it in Part 2.
   - **Region:** the one closest to where most visitors are. Vercel will run the app in the same region later.
3. Choose **Create new project** and wait about two minutes until it says it's ready.
4. Find the **project ref**: it's the 20 lowercase letters in the dashboard address, `supabase.com/dashboard/project/<project-ref>`. Note it down; it isn't secret.

**Check:** the project's home page shows "Project status: Healthy" (or no warning banner).

---

## Part 2: Push the migrations

The migrations in `supabase/migrations/` build the whole database: tables, Row Level Security, the write functions and the hourly job that deletes guests after 24 hours. You push them from your computer with the Supabase CLI that's already in the project.

Run these in the project folder.

1. Sign the CLI in to your Supabase account. A browser tab opens; approve it there.
   ```powershell
   npx supabase login
   ```
2. Link this folder to the hosted project. Replace `<project-ref>` with the ref from Part 1. When it asks, paste the database password.
   ```powershell
   npx supabase link --project-ref <project-ref>
   ```
3. Preview what will run. It should list the five migration files and change nothing yet.
   ```powershell
   npx supabase db push --remote --dry-run
   ```
4. Push them for real. It asks once before writing; answer `y`.
   ```powershell
   npx supabase db push --remote
   ```

> **Two flags matter in CLI 3.5.** Without `--remote`, `db push` targets your *local* database, not the hosted one. And never add `--include-seed`: `supabase/seed.sql` holds the local test account, which must not exist on the live site.

**Check:**
- In the dashboard, **Table Editor** lists `profiles`, `groups`, `group_members`, `expenses`, `expense_splits`, `settlements` and `categories`, each marked as protected by RLS.
- **Integrations → Cron** (or **Database → Cron Jobs**) shows `delete-expired-guests` running hourly at minute 17.
- In **SQL Editor**, this runs without an error and returns `0` (the number of expired guests it deleted; there are none yet):
  ```sql
  select public.delete_expired_guests();
  ```

### Later: new migrations

Whenever a phase adds a file to `supabase/migrations/`, test it locally first (`npm run db:reset`, `npm run db:test`), merge it, then run step 4 again. The CLI pushes only the migrations the hosted database hasn't seen. Never edit a migration that's already been pushed; add a new one instead.

---

## Part 3: Auth settings

These are set by hand in the dashboard. **Don't run `npx supabase config push`**: `supabase/config.jsonc` describes the local stack (its site URL is `localhost`), and pushing it would point the live sign-in emails at your computer.

Menu names below are from the **Authentication** section of the project's sidebar. Supabase moves these around now and then; if one isn't where it says, use the dashboard's search.

1. **Sign In / Providers**
   - **Allow anonymous sign-ins:** on. Guest mode depends on it.
   - **Allow new users to sign up:** on.
   - Under **Email**: keep the provider enabled, and set **Minimum password length** to `8` (it matches the app's own check).
   - **Confirm email:** off (recommended, see the note below). Save.
2. **URL Configuration**: leave it for now. You'll fill it in once Vercel gives you the live address (Part 4, step 6).
3. **Rate Limits:** leave **Anonymous sign-ins** at the default (30 per hour per IP address). Turnstile in Part 5 is the main bot protection.

> **Why turn "Confirm email" off?** Supabase's built-in email sender only delivers to members of your Supabase team, at most two emails an hour. With confirmation on, nobody else could finish signing up, and a guest keeping their demo would stay a guest until they clicked a link that never arrives. With it off, sign-up works at once, exactly as it does locally.
>
> Password-reset emails still use that sender, so they only reach your own team's addresses. To make resets work for everyone, add a custom SMTP provider later (for example [Resend](https://resend.com), which has a free tier): **Authentication → Emails → SMTP Settings**. Then you can also turn "Confirm email" back on if you want it.

**Check:** **Sign In / Providers** shows anonymous sign-ins on and email confirmation off.

---

## Part 4: Deploy to Vercel

### Get the two Supabase values

In the Supabase dashboard, choose **Connect** at the top of the project (or **Project Settings → API Keys** and **Data API**), and copy:

- the **Project URL** (`https://<project-ref>.supabase.co`), and
- the **publishable key** (starts with `sb_publishable_`).

The app doesn't use the **secret key** at all, so don't copy it anywhere. It bypasses Row Level Security, so the fewer places it lives, the better.

### Create the Vercel project

1. Push your latest work to GitHub. Vercel deploys the `main` branch as production, so merge your phase branches into `main` first.
2. In [Vercel](https://vercel.com/new), choose **Add New → Project**, then **Import** next to `expense-splitter`. (The first time, Vercel asks to install its GitHub app; allow it for this repository.)
3. Vercel detects Next.js. Leave the build settings as they are.
4. Open **Environment Variables** and add these. Each applies to **Production** and **Preview**:

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | the Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key |
   | `NEXT_PUBLIC_SITE_URL` | leave it for now (step 6) |

   Leave `CURRENCY_API_BASE_URL` out: the app uses Frankfurter's public address by default. Leave `NEXT_PUBLIC_TURNSTILE_SITE_KEY` out until Part 5.
5. Choose **Deploy** and wait for "Congratulations". Note the production address, for example `https://expense-splitter-abc.vercel.app`. (You can rename it under **Settings → Domains**; do that now if you want a nicer name, because the next steps use it.)
6. Tell both sides the address:
   - **Vercel:** **Settings → Environment Variables**, add `NEXT_PUBLIC_SITE_URL` = your address, with no slash at the end.
   - **Supabase:** **Authentication → URL Configuration**:
     - **Site URL:** your address.
     - **Redirect URLs:** add `https://<your-address>/**`. If you want sign-in emails to work from local development too, also add `http://localhost:3000/**`.
7. Redeploy so the new variable takes effect: **Deployments**, the latest one's **⋯** menu, **Redeploy**. Values that start with `NEXT_PUBLIC_` are baked in at build time, so every change to one needs a redeploy.

### Node version

The project targets Node.js 26. In Vercel, **Settings → Build and Deployment → Node.js Version**, choose **26.x**. If 26 isn't offered yet, choose the newest version listed; the app runs on it.

**Check:** open the production address. The landing page loads, and **Try as Guest** opens the demo with five groups.

---

## Part 5: Cloudflare Turnstile

Turnstile checks that a visitor is a person before Supabase creates a guest, an account or a password-reset email. Most people never see it; a suspicious visitor gets a one-click checkbox.

It has two keys:

- **Site key:** public. It goes in Vercel as `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, and the app shows the check with it.
- **Secret key:** private. It goes only in Supabase, which checks every sign-in with it. The app never sees it.

### Create the widget

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com). You don't need a domain on Cloudflare.
2. In the sidebar, open **Turnstile** (under **Application security** in newer layouts; or search "Turnstile"), then choose **Add widget**.
3. Fill in:
   - **Widget name:** `Expense Splitter`
   - **Hostnames:** your production host without `https://`, for example `expense-splitter-abc.vercel.app`. Add `localhost` too if you want to try the real widget locally.
   - **Widget mode:** **Managed** (Cloudflare's recommendation: it asks for a click only when a visitor looks suspicious).
   - **Pre-clearance:** No.
4. Choose **Create**.
5. Copy both keys. Put the **secret key** in your password manager right away.

### Switch it on: site key first, then the secret

The order matters. Once Supabase requires a check, every sign-in without one fails, so the app has to send it first.

1. **Vercel:** **Settings → Environment Variables**, add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = the site key (Production and Preview). Redeploy.
2. Open the live site and click **Try as Guest**. It should still work: the app now runs the check, and Supabase just doesn't require it yet.
3. **Supabase:** **Authentication → Attack Protection** (called **Bot and Abuse Protection** in some layouts):
   - **Enable CAPTCHA protection:** on.
   - **Provider:** Turnstile by Cloudflare.
   - **Secret key:** paste the Turnstile secret key.
   - Save.

> **Preview deployments.** Vercel previews use other addresses (`expense-splitter-git-<branch>-….vercel.app`). Turnstile only runs on the hostnames you listed, so sign-ins fail on previews while CAPTCHA is on. Test sign-ins on the production address, or add a preview's host to the widget while you test it.

### Local development

Nothing changes locally: leave `NEXT_PUBLIC_TURNSTILE_SITE_KEY` empty in `.env.local` and the app skips the check, because the local Supabase stack doesn't require one.

To try the whole flow locally, use Cloudflare's [test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/), which always pass:

1. In `.env.local`: `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA`
2. In `supabase/config.jsonc`, under `"auth"`, temporarily add:
   ```jsonc
   "captcha": {
     "enabled": true,
     "provider": "turnstile",
     "secret": "1x0000000000000000000000000000000AA"
   },
   ```
3. Restart the stack (`npm run db:stop`, then `npm run db:start`) and the dev server.

Undo both when you're done; don't commit the `captcha` block.

**Check:** in incognito on the live site, **Try as Guest** opens the demo. In Supabase, **Authentication → Users** shows a new anonymous user.

---

## Part 6: Test in incognito

Open a private window on the production address and run through:

1. **Landing:** loads quickly in light and dark (toggle at the bottom).
2. **Guest:** **Try as Guest** opens five groups. Add an expense in Trip to Japan in yen: it shows the dollar amount and the rate. Record a payment from Settle up.
3. **Shareable link:** open `https://<your-address>/guest` in a second private window. It starts a fresh demo.
4. **Keep the demo:** from the sidebar card, **Create an account**. You land back in your groups with your changes, and the sidebar shows your name.
5. **Sign out, sign back in** with that account.
6. **Sign up fresh** in another private window: an empty account.
7. Close all private windows, open a new one: no demo carries over.

Then run Lighthouse on the landing page and on a group page (Chrome DevTools → **Lighthouse**, mode **Navigation**, device **Mobile**) and note the scores for the README.

When you're done testing, delete your test account in **Authentication → Users**. Guests clean themselves up after 24 hours.

---

## Troubleshooting

| What you see | Likely cause | Fix |
|--------------|--------------|-----|
| `db push` says "Remote migration versions not found in local migrations directory" | Something was changed in the hosted database by hand | Don't use `--include-all` blindly; ask before repairing the history (`npx supabase migration list --remote` shows both sides) |
| `db push` changed nothing on the hosted project | `--remote` was left out, so it ran against the local stack | Run it again with `--remote` |
| "The guest demo couldn't start just now" after Try as Guest | Anonymous sign-ins are off, or CAPTCHA is on in Supabase but the site key isn't deployed | Part 3 step 1; Part 5, site key first |
| "We couldn't confirm you're not a bot" | The Turnstile hostname doesn't match the address, or the secret key in Supabase is wrong | Check the widget's hostnames and paste the secret again |
| Sign-in emails link to `localhost` | Site URL still unset, or `config push` was run | Part 4 step 6 |
| "Email address not authorized" on sign-up or reset | Confirm email is on, or a reset was sent without custom SMTP | Part 3 note |
| A `NEXT_PUBLIC_` change does nothing | The app wasn't rebuilt | Redeploy in Vercel |
