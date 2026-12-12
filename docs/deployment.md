# Deployment guide

How to put Expense Splitter online: the shared Supabase project for the database and sign-ins, Vercel for the app, and Cloudflare Turnstile to keep bots out of the guest demo.

Do the parts in order. Each one ends with a quick check so you know it worked before moving on.

| Part | What you do | Time |
|------|-------------|------|
| [1](#part-1-the-shared-supabase-project) | Understand the shared Supabase project | 2 min |
| [2](#part-2-create-the-tables) | Create the tables and expose the schema | 5 min |
| [3](#part-3-auth-settings) | Set the sign-in settings | 5 min |
| [4](#part-4-deploy-to-vercel) | Deploy to Vercel | 10 min |
| [5](#part-5-cloudflare-turnstile) | Create a Turnstile key and switch on bot protection | 10 min |
| [6](#part-6-test-in-incognito) | Test the live site in incognito | 5 min |

You need free accounts on [Supabase](https://supabase.com), [Vercel](https://vercel.com) and [Cloudflare](https://dash.cloudflare.com/sign-up). The code is already on GitHub.

> **Keep secrets out of the repo.** The database password and every secret key go in a password manager and in the host's settings, never in a committed file or a chat. The only values that are safe in the browser are the ones that start with `NEXT_PUBLIC_`.

---

## Part 1: The shared Supabase project

Supabase's free plan allows two active projects, so this app shares the `frontend-projects` project with other apps. Each app keeps its tables and functions in its own schema. This one's is `expense_splitter`, and nothing goes in `public`.

Some things belong to the whole project, so changing them affects every app in it:

- **The user list.** Someone who signed up in another app can sign in here with the same email and password. This app marks its own sign-ups with `app: "expense-splitter"`, and only those get a profile or are deleted by the guest cleanup.
- **Sign-in settings:** email confirmation, password length, anonymous sign-ins, CAPTCHA, the Site URL and the email sender.
- **The migration history.** `db push` keeps one list per project, and it belongs to the first app that used it (Tastemap).

> **Never run these from this folder against the shared project:** `db push --remote`, `migration repair`, `db pull`, `db reset --remote` or `config push`. The first three read or rewrite another app's migration history, `db reset --remote` erases every app's data, and `config push` overwrites every app's settings.

If this folder was linked to the project, unlink it. That makes those commands fail safely, and it keeps the local stack on its own service versions (linking pins the hosted ones, and some can't be downloaded):

```powershell
npx supabase unlink
```

---

## Part 2: Create the tables

### Run the SQL

The files in `supabase/migrations/` build everything: the schema, tables, Row Level Security, the write functions and the hourly job that deletes guests after 24 hours. You run them in the dashboard's SQL Editor as one transaction, so if anything fails, nothing is changed.

1. Copy all the migrations to the clipboard. Run this in the project folder:
   ```powershell
   "begin;`n" + ((Get-ChildItem supabase/migrations/*.sql | Sort-Object Name | Get-Content -Raw -Encoding utf8) -join "`n") + "`ncommit;" | Set-Clipboard
   ```
2. In the [Supabase dashboard](https://supabase.com/dashboard), open `frontend-projects`, then **SQL Editor**, and start a new query.
3. Paste and choose **Run**. If Supabase warns about the statements it found, check that the query starts with `begin;` and mentions only `expense_splitter`, then confirm.

Don't run `supabase/seed.sql` there: it creates the local test account, which must not exist on the live site.

### Expose the schema

The app reads its tables through Supabase's Data API, which serves only the schemas you list.

> **Run the SQL first.** If a listed schema doesn't exist, the Data API stops loading for the whole project, so every app in it fails until the schema is created or taken off the list.

1. Open **Project Settings → Data API → Exposed schemas**.
2. Add `expense_splitter`. Leave the ones already there, because other apps need them. Save.
3. Reload the page and check that it's still listed.

**Check:**
- In **Table Editor**, switch the schema to `expense_splitter`. It lists `profiles`, `groups`, `group_members`, `expenses`, `expense_splits`, `settlements` and `categories`, each protected by RLS.
- **Integrations → Cron** shows `expense-splitter-delete-expired-guests` running hourly at minute 17.
- In **SQL Editor**, this returns `0` on a new setup, or the number of expired guests it just deleted:
  ```sql
  select expense_splitter.delete_expired_guests();
  ```

### Later: new migrations

Test a new migration locally first (`npm run db:reset`, `npm run db:test`) and merge it. Then run only that file in the SQL Editor, before deploying the code that needs it:

```powershell
"begin;`n" + (Get-Content supabase/migrations/<file>.sql -Raw -Encoding utf8) + "`ncommit;" | Set-Clipboard
```

For example, the storage limits (added after the first deploy):

```powershell
"begin;`n" + (Get-Content supabase/migrations/20261212090000_abuse_limits.sql -Raw -Encoding utf8) + "`ncommit;" | Set-Clipboard
```

Never edit a migration that has already run on the hosted project; add a new one. Supabase doesn't track which of this app's files have run, so note it in the pull request.

---

## Part 3: Auth settings

These apply to every app in the shared project, so some may already be set. Set them by hand in the dashboard. **Don't run `npx supabase config push`**: `supabase/config.jsonc` describes the local stack (its site URL is `localhost`), and pushing it would point every app's sign-in emails at your computer.

Menu names below are from the **Authentication** section of the project's sidebar. Supabase moves these around now and then; if one isn't where it says, use the dashboard's search.

1. **Sign In / Providers**
   - **Allow anonymous sign-ins:** on. Guest mode depends on it. It's on for the other apps too, so each app's security rules must limit a user to their own rows.
   - **Allow new users to sign up:** on.
   - Under **Email**: keep the provider enabled, and set **Minimum password length** to `8` (it matches the app's own check).
   - **Confirm email:** off (recommended, see the note below). Save.
2. **URL Configuration**: leave it for now. You'll add to it once Vercel gives you the live address (Part 4, step 6).
3. **Rate Limits:** leave **Anonymous sign-ins** at the default (30 per hour per IP address). Guest sessions start in the visitor's browser, so each visitor has their own limit.

> **Why turn "Confirm email" off?** Supabase's built-in email sender only delivers to members of your Supabase team, at most two emails an hour. With confirmation on, nobody else could finish signing up, and a guest keeping their demo would stay a guest until they clicked a link that never arrives. With it off, sign-up works at once, exactly as it does locally.
>
> Password-reset emails use the same sender unless the project has custom SMTP (**Authentication → Emails → SMTP Settings**). If another app already set that up, resets work here too.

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
     - **Site URL:** leave it if another app has set it. It's only a fallback, because this app sends its own return address with each email.
     - **Redirect URLs:** keep the existing ones and add `https://<your-address>/**`. If you want sign-in emails to work from local development too, also add `http://localhost:3000/**`.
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

> **Stop before the last step while the project is shared.** CAPTCHA is one switch for the whole project. Once it's on, every app's sign-in, sign-up and password reset must send a Turnstile token, and Tastemap doesn't yet, so nobody could sign in to it. You can create the widget and deploy the site key now, but turn CAPTCHA on in Supabase only after the other apps send tokens too. Their hostnames must be on the same widget, because Supabase holds one secret key. Until then, two things limit abuse: 30 anonymous sign-ins per hour per IP address, and the storage limits in the database (the `abuse_limits` migration). They slow a bot down but don't stop one that uses many addresses. If you see a flood of guests in **Authentication → Users**, turn off **Allow anonymous sign-ins**; accounts keep working.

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
3. Once every app in the project sends a token, **Supabase:** **Authentication → Attack Protection** (called **Bot and Abuse Protection** in some layouts):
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

When you're done testing, delete your test account in **Authentication → Users**. The list holds every app's users, so check the email first. Guests clean themselves up after 24 hours.

---

## Troubleshooting

| What you see | Likely cause | Fix |
|--------------|--------------|-----|
| `db push` says "Remote migration versions not found in local migrations directory" | The project is shared, and the history belongs to another app | Don't run the `migration repair` or `db pull` it suggests. Use the SQL Editor (Part 2) |
| "Invalid schema: expense_splitter" (PGRST106), or groups don't load after signing in | The schema isn't exposed | Part 2, Expose the schema |
| `npm run db:start` fails with `schema "expense_splitter" does not exist` | The local database is from before the schema move | `npx supabase start --ignore-health-check`, then `npm run db:reset` (erases local data) |
| The local stack can't pull an image after linking | Linking pinned the hosted project's service versions | `npx supabase unlink`, delete any `*-version` files left in `supabase/.temp/`, then `npm run db:start` |
| "The guest demo couldn't start just now" after Try as Guest | Anonymous sign-ins are off, or CAPTCHA is on in Supabase but the site key isn't deployed | Part 3 step 1; Part 5, site key first |
| "We couldn't confirm you're not a bot" | The Turnstile hostname doesn't match the address, or the secret key in Supabase is wrong | Check the widget's hostnames and paste the secret again |
| Sign-in emails link to `localhost` | Site URL still unset, or `config push` was run | Part 4 step 6 |
| "Email address not authorized" on sign-up or reset | Confirm email is on, or a reset was sent without custom SMTP | Part 3 note |
| A `NEXT_PUBLIC_` change does nothing | The app wasn't rebuilt | Redeploy in Vercel |
