# Real accounts and Google sign-in (Supabase)

This turns the demo into a real app: real "Continue with Google", email sign-up, and a shared database. You do the account steps below once (about 20 minutes). The code is already in the repo and is switched on with settings, so the browser demo keeps working when the settings are off.

## What you get

| | Demo (`VITE_BACKEND=local`) | Real (`VITE_BACKEND=supabase`) |
|---|---|---|
| Sign in | Mock, one shared fake Google account | Real Google and email accounts |
| Data | In each browser | One shared database, per user |
| Admin role | Anyone can fake it | Set only in the database |
| Same email with password and Google | n/a | One account (Supabase links them) |

## 1. Create the Supabase project
1. Go to https://supabase.com, sign in (GitHub login works), click **New project**.
2. Name it `algotrail`, pick a region near your users, set a database password (save it), choose the Free plan, and click **Create**. Wait a minute or two.

## 2. Create the tables and load the content
1. In the project, open **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` from this repo, copy everything, paste it, and click **Run**. It creates the tables and the security rules.
3. New query again. Paste `supabase/seed.sql` and click **Run**. This loads the courses, patterns and questions.

If you change the seed data in `src/data`, run `node scripts/generate-seed.mjs` and run the new `supabase/seed.sql` again.

## 3. Make yourself the admin
Do this **before your first sign-in**, in a new SQL query (use your own email):

```sql
insert into admin_emails (email) values ('you@example.com');
```

If you already signed in once, run this instead:

```sql
update profiles set role = 'admin' where lower(email) = lower('you@example.com');
```

Everyone else becomes a learner on the Free plan. This email is never stored in the code or the repo.

## 4. Create the Google sign-in credentials
1. Go to https://console.cloud.google.com and create a project (or pick one).
2. **APIs & Services, OAuth consent screen:** choose **External**, fill in the app name and your support email, save. The default scopes (email, profile, openid) are enough.
   - While the app is in **Testing** status, only emails listed under **Test users** can sign in. Add yours and your testers, or click **Publish app** to allow everyone.
3. **APIs & Services, Credentials, Create credentials, OAuth client ID:** type **Web application**.
4. **Authorized JavaScript origins:** add `http://localhost:5173` and your live site, for example `https://<your-app>.azurestaticapps.net`.
5. **Authorized redirect URIs:** add `https://<project-ref>.supabase.co/auth/v1/callback`. Supabase shows the exact address in step 5 below (Authentication, Providers, Google), so copy it from there.
6. Click **Create**, and copy the **Client ID** and **Client secret**.

## 5. Turn on Google in Supabase
1. **Authentication, Providers, Google:** enable it, paste the Client ID and Client secret, and save.
2. **Authentication, URL Configuration:**
   - **Site URL:** your live site address.
   - **Redirect URLs:** add `http://localhost:5173/**` and `https://<your-app>.azurestaticapps.net/**`.
3. **Authentication, Providers, Email:** for a quick start you can turn **Confirm email** off. If it stays on, people who sign up with a password must click the link in their email before they can log in (the app tells them so).

## 6. Run it on your computer
1. In **Project Settings, API** copy the **Project URL** and the **anon public** key.
2. Put them in `.env.local` (this file is git-ignored):

   ```
   VITE_BACKEND=supabase
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```
3. Restart `npm run dev` (Vite reads settings only at start) and open http://localhost:5173/login.
4. Click **Continue with Google**. You go to Google, then back to the app, signed in.

## 7. Turn it on in production
1. GitHub repo, **Settings, Secrets and variables, Actions, Variables** tab, **New repository variable**. Add all three:
   - `VITE_BACKEND` = `supabase`
   - `VITE_SUPABASE_URL` = your Project URL
   - `VITE_SUPABASE_ANON_KEY` = your anon public key
2. Run **CD** again (Actions tab, CD, Run workflow). The build now uses the real backend.

The URL and anon key are public by design. They end up in the website's files, and the database rules (Row Level Security in `schema.sql`) are what protect the data.

**Never** put the `service_role` key in this repo, in a `VITE_` setting, or in GitHub variables used by the build. It bypasses all rules.

## How it behaves
- **Existing account, new Google login:** if the Google email matches an existing account, Supabase signs into that same account, so progress and plan stay.
- **Roles:** the browser can change only its own name and monthly goal. Questions, patterns, courses and plans can be changed only by an admin, and the database refuses anything else.
- **Progress, notes, bookmarks:** each user sees only their own.
- **Logout** returns to the Home page.

## Known limits (do before charging money or selling paid content)
- Paid course content (System Design) is hidden in the UI for Free users, but the database still lets any signed-in or anonymous visitor read its questions. Add an entitlement check to the `items` read rule when you sell paid content.
- Quiz correct answers are sent to the browser and scored there. Move scoring into a database function when quizzes ship.
- There is no payment or password-reset screen yet. Supabase can send reset emails, and the app needs a page for it.
- Supabase's free plan pauses a project after about a week without activity. Open the dashboard and click **Restore** if that happens.

## Troubleshooting
| Problem | Fix |
|---|---|
| Google says `redirect_uri_mismatch` | The redirect URI in Google Cloud must be exactly `https://<project-ref>.supabase.co/auth/v1/callback`. |
| Google says "access blocked" or "app not verified" | The consent screen is in Testing. Add your email as a **Test user**, or publish the app. |
| Back on the app but not signed in | The site address is missing in Supabase **Redirect URLs**, or the Site URL is wrong. |
| "Your profile could not be loaded" | `schema.sql` was not run, or the sign-up trigger is missing. Run it again. |
| Page says `VITE_BACKEND=supabase needs ...` | The two Supabase settings are missing. Restart the dev server after editing `.env.local`. |
| You are not an admin | The email was added to `admin_emails` after your first sign-in. Run the `update profiles` query in step 3. |
| The Add buttons are missing for the admin | Same as above, or the page was loaded before the role changed. Log out and in. |
