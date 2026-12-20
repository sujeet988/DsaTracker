# Production deployment notes

How to put AlgoTrail on the internet with Azure. Read **section 1** first: it says what this app is, and what it is not, in its current state.

Contents
1. [Read this first](#1-read-this-first)
2. [Before every deploy: checklist](#2-before-every-deploy-checklist)
3. [Option A: Azure Static Web Apps (recommended)](#3-option-a-azure-static-web-apps-recommended)
4. [Option B: Azure Blob Storage static website](#4-option-b-azure-blob-storage-static-website)
5. [Custom domain and HTTPS](#5-custom-domain-and-https)
6. [Settings baked into the build](#6-settings-baked-into-the-build)
7. [After deploy: verify](#7-after-deploy-verify)
8. [Updates and rollback](#8-updates-and-rollback)
9. [Cost](#9-cost)
10. [Going from demo to real production](#10-going-from-demo-to-real-production)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Read this first

The app is a **static site**: after `npm run build` it is just files (HTML, JavaScript, CSS) in the `dist/` folder. It needs no server, so it does **not** need an Azure App Service ("Web App").

In its current state it is a **demo**, not a product with real users:

| Thing | Today | What that means once it is public |
|---|---|---|
| Data | Saved in each visitor's own browser (localStorage) | Nothing is shared between people or devices. Clearing the browser clears the data. |
| Login | A local mock | Anyone can create an account, but it only exists in their own browser. |
| Roles (admin) | Decided in the browser | Anyone can make themselves admin with the browser's developer tools. |
| Demo accounts | `admin@demo.dev`, `learner@demo.dev`, etc. are inside the built files | Anyone can read the passwords from the site's JavaScript. |
| "Continue with Google" | Simulated | It signs everyone in as the same demo account. It is not real Google login. |
| Payments | None | Plans page does not take money. |

So it is fine to **show it to people** (portfolio, feedback, a demo link). It is **not** fine to collect real users, real passwords or real money until a backend exists (see [section 10](#10-going-from-demo-to-real-production)).

## 2. Before every deploy: checklist

Run these in the project folder. All must pass.

```bash
npm install
npm run lint
npm test
npm run build
```

Then check:

- [ ] `dist/` contains `index.html`, `assets/`, and `staticwebapp.config.json`.
- [ ] You did **not** build with a `.env.local` that holds private values (see [section 6](#6-settings-baked-into-the-build)). Easiest: build on GitHub (Option A does this for you).
- [ ] You decided what to do about the demo accounts and the simulated Google button (section 1). For a public demo link it is acceptable; just know it.
- [ ] Preview the production build locally: `npm run preview`, then open the address it prints and click through Home, Login, Questions.

## 3. Option A: Azure Static Web Apps (recommended)

Why: free tier, free HTTPS, free custom domain, deploys by itself every time you push to GitHub, and handles page links like `/app/questions` correctly when someone refreshes the page.

The file `public/staticwebapp.config.json` is already in the project. It sends every unknown path to `index.html` (so refresh and shared links work), caches the built files for a year, and adds basic security headers.

### Steps

1. Sign in to https://portal.azure.com. You need an Azure subscription (a free account works).
2. Search for **Static Web Apps** and click **Create**.
3. Fill in:
   - **Subscription / Resource group:** create a new group, for example `rg-algotrail`.
   - **Name:** for example `algotrail`.
   - **Plan type:** **Free**.
   - **Region:** pick the one closest to your users (for example Central India or East Asia).
   - **Source:** **GitHub**. Click **Sign in with GitHub** and allow access.
   - **Organization / Repository / Branch:** `sujeet988` / `DsaTracker` / `main`.
4. **Build details:**
   - **Build Presets:** **Custom**
   - **App location:** `/`
   - **Api location:** leave empty
   - **Output location:** `dist`
5. Click **Review + create**, then **Create**.
6. Azure adds a workflow file to your repo (`.github/workflows/azure-static-web-apps-....yml`) and a secret in GitHub. This starts the first build.
7. Watch the build in your repo under the **Actions** tab. It takes about 2 to 3 minutes.
8. When it is green, open the Static Web App in the portal and click the **URL** shown on the Overview page (it looks like `https://<random-name>.azurestaticapps.net`).

> **This repo already has its own pipeline** (`.github/workflows/ci.yml` and `cd.yml`, see [section 3.1](#31-the-github-actions-pipeline-ci-and-cd)). In step 3 choose the deployment source **Other** instead of GitHub, or delete the workflow file Azure adds, so two pipelines do not deploy the same site.
>
> **Important:** if you did let Azure add its workflow file, it commits it to your GitHub repo. Run `git pull` on your computer **before** your next `git push`, or the push will be rejected.

### 3.1 The GitHub Actions pipeline (CI and CD)

Two workflow files are in `.github/workflows/`:

| File | Runs when | What it does |
|---|---|---|
| `ci.yml` | every push to any branch except `main`, every pull request, by hand on any branch, and when `cd.yml` calls it | `npm ci`, lint, unit tests, production build (`npm run build`), checks `dist/` is complete, uploads `dist` as an artifact |
| `cd.yml` | every push to `main` (production), or by hand on **any branch** (see below) | runs `ci.yml`, then uploads that exact `dist` to Azure Static Web Apps |

One-time setup:

1. In Azure, open your Static Web App, then **Manage deployment token**, and copy the token.
2. In GitHub open the repo, then **Settings, Secrets and variables, Actions, New repository secret**. Name it `AZURE_STATIC_WEB_APPS_API_TOKEN` and paste the token.
3. Optional: **Settings, Environments, production** lets you require an approval before each deploy.
4. Push to `main`. Watch **Actions**: CI runs first, then Deploy.

**Build or deploy any branch by hand:**
1. GitHub, **Actions** tab, pick **CI** (build and test only) or **CD** (build, test and deploy).
2. Click **Run workflow**. In **Use workflow from**, choose your branch.
3. For CD also choose **Where to deploy**: `production` replaces the live site with that branch; `preview` publishes it to a separate test URL (shown in the deploy log) and leaves production alone. Prefer `preview` for unfinished work.
4. If you added required reviewers or a branch rule to the `production` environment, a branch other than `main` will be blocked or wait for approval.

Notes:
- The build runs on GitHub, where `.env.local` does not exist, so your private email is never baked in.
- If a lint, test or build step fails, nothing is deployed.
- To use Blob Storage (Option B) instead, replace the deploy step in `cd.yml` with the upload step from section 4.3.

### If the build fails in GitHub Actions

Open the failed run in the Actions tab and read the log. Common causes:

- Node version too old. In the workflow file, under the build step, set the Node version: add `env: NODE_VERSION: 20` (or a newer version) to the `Build And Deploy` step.
- A test or lint error: the same commands as section 2 must pass locally.

## 4. Option B: Azure Blob Storage static website

Why you might choose it: very cheap, and you already thought of it. Downsides: custom domain with HTTPS needs an extra service (Front Door), and refreshing on a deep link like `/app/questions` returns a 404 **status** (the page still shows correctly, because we set the error page to `index.html`).

### 4.1 Create everything (Azure CLI)

Install the Azure CLI, then:

```bash
az login

# Names: the storage account name must be globally unique, 3-24 lowercase letters/numbers.
RG=rg-algotrail
LOCATION=centralindia
ACCOUNT=algotrailweb12345

az group create --name $RG --location $LOCATION

az storage account create \
  --name $ACCOUNT --resource-group $RG --location $LOCATION \
  --sku Standard_LRS --kind StorageV2 --min-tls-version TLS1_2

# Turn on the static website feature. The error document must also be index.html
# so that React Router pages work on refresh.
az storage blob service-properties update \
  --account-name $ACCOUNT --static-website \
  --index-document index.html --404-document index.html
```

Find your site address:

```bash
az storage account show --name $ACCOUNT --resource-group $RG --query "primaryEndpoints.web" -o tsv
```

It looks like `https://algotrailweb12345.z13.web.core.windows.net/`.

### 4.2 Build and upload

```bash
npm run build

az storage blob upload-batch \
  --account-name $ACCOUNT --source dist --destination '$web' --overwrite
```

(Use single quotes around `$web` so the shell does not treat it as a variable.)

Make the main page always fresh while the built files are cached for a long time. The built file names change on every build, so this is safe:

```bash
az storage blob update --account-name $ACCOUNT --container-name '$web' \
  --name index.html --content-cache-control "no-cache"
```

Open the address from 4.1 and click through the site.

### 4.3 Deploy automatically from GitHub (optional)

Create a service principal and store it as a GitHub secret, then add a workflow `.github/workflows/deploy-blob.yml`:

```yaml
name: Deploy to Azure Blob
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: azure/login@v2
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      - run: |
          az storage blob upload-batch \
            --account-name ${{ vars.STORAGE_ACCOUNT }} \
            --source dist --destination '$web' --overwrite --auth-mode key
```

Create the secret with:

```bash
az ad sp create-for-rbac --name algotrail-deploy --role contributor \
  --scopes /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/rg-algotrail --sdk-auth
```

Paste the JSON it prints into GitHub, under **Settings, Secrets and variables, Actions**, as `AZURE_CREDENTIALS`. Add a repository variable `STORAGE_ACCOUNT` with your account name. Treat that JSON like a password and never commit it.

## 5. Custom domain and HTTPS

You need a domain name (for example from GoDaddy, Namecheap or Azure DNS).

**With Static Web Apps (Option A):**
1. In the portal open your Static Web App, then **Custom domains**, then **Add**.
2. Enter your domain (for example `www.yourdomain.com`).
3. Azure shows a DNS record to create. At your domain provider, add a **CNAME** record from `www` to your `*.azurestaticapps.net` address.
4. For a bare domain (`yourdomain.com`), Azure asks for a TXT record to prove you own it, and your DNS provider must support an ALIAS or ANAME record. If it does not, use `www` and redirect the bare domain to it.
5. Wait for validation (a few minutes up to an hour). HTTPS certificates are issued and renewed for free.

**With Blob storage (Option B):**
1. Create an **Azure Front Door (Standard)** profile.
2. Add an **origin** that points to the static website address from 4.1 (without `https://`). Set the origin host header to the same address.
3. Add your custom domain to Front Door and choose **Azure managed certificate**.
4. Create the DNS records Front Door tells you to add.
5. Optional: add a Front Door rule so unknown paths return `index.html` with status 200.
Expect an extra monthly cost for Front Door.

## 6. Settings baked into the build

Vite writes every `VITE_...` value into the built JavaScript at **build time**. Anyone can read them in the browser. So never put secrets in them.

| Variable | Public value to use | Note |
|---|---|---|
| `VITE_USE_API` | `false` (demo) | `true` only after a real backend exists |
| `VITE_API_URL` | empty (demo) | The backend address, later |
| `VITE_DEMO_MODE` | `true` or `false` | Shows demo controls on the Profile page |
| `VITE_DEMO_GOOGLE_EMAIL` | leave **unset** | Falls back to `google.user@demo.dev` |
| `VITE_DEMO_GOOGLE_NAME` | leave **unset** | Falls back to "Google User" |
| `VITE_DEMO_ADMIN_EMAILS` | leave **unset** | Otherwise that email becomes admin for anyone who knows it |

Your private values live in `.env.local`, which is ignored by Git. A build on GitHub never sees it. A build on your own computer **does** read it, which is why you should not upload a `dist/` you built locally unless you removed those values first.

To set variables for a GitHub build (Option A), add `env:` entries under the build step of the workflow file, or add them in the Static Web App portal under **Environment variables**. Only add the non-secret values from the table.

## 7. After deploy: verify

Open the live address in a normal and a private (incognito) window and check:

- [ ] Home page loads, with the logo, header and courses.
- [ ] `https://<your-address>/login` opens directly (not a blank page or an Azure error).
- [ ] Log in with a demo account, open **Questions**, and **refresh the page**. It must stay on Questions.
- [ ] Both courses appear in the sidebar. Free learner sees System Design locked.
- [ ] Log out sends you to the Home page.
- [ ] Dark mode toggle works.
- [ ] On a phone (or the browser's mobile view): menu drawer and bottom tabs appear.
- [ ] Open the browser's developer tools, **Console** tab: no red errors.
- [ ] Open **Network** tab, reload: files come from your Azure address and load over `https`.

## 8. Updates and rollback

**Option A:** push to `main` on GitHub and the site updates by itself. If a deploy breaks the site, revert the commit (`git revert <commit>` then push) and it redeploys the old version. Static Web Apps also keeps preview environments for pull requests, which is useful for checking changes before merging.

**Option B:** run section 4.2 again. To roll back, check out the older commit, build, and upload again. For safety you can enable **blob versioning** on the storage account.

Visitors' saved data stays in their browsers. When the saved data format changes, bump `SEED_VERSION` in `src/services/repositories/local/db.ts` (see the seed upgrade tests) so older browsers get new seed records.

## 9. Cost

Prices change, so check the Azure pricing calculator. Rough picture:

- **Static Web Apps, Free plan:** no charge for a small site like this (there are bandwidth limits).
- **Blob static website:** a few cents to a few dollars a month for storage and bandwidth at demo traffic.
- **Front Door (needed for a custom HTTPS domain on blob storage):** a fixed monthly fee, noticeably more than the storage itself.
- **Domain name:** about the price of a typical yearly domain registration.

Set a **budget alert** in Azure Cost Management so a surprise cannot grow.

## 10. Going from demo to real production

**Real Google sign-in and a shared database are built in (Supabase).** Follow [supabase-google-setup.md](supabase-google-setup.md). Points 1 to 5 below are then mostly covered, except payments and the known limits listed in that file.

Do this before real users, real passwords or money. The app is built for it: only the files named below change, and the pages stay the same.

1. **Backend and database.** Build an API for the data (users, progress, questions, courses, plans, quiz attempts). On Azure that could be Azure Functions or Container Apps with Azure SQL or Cosmos DB. Static Web Apps can host a linked API (Azure Functions) in the same project.
2. **Real login.** Replace `MockAuthService` (`src/services/auth/`) with a real provider: Microsoft Entra External ID, Firebase Auth, Supabase, or your own API. Use it for email login and real "Sign in with Google".
3. **Switch the data layer.** Finish `src/services/repositories/remote/`, then build with `VITE_USE_API=true` and `VITE_API_URL=https://<your-api>`.
4. **Enforce rules on the server.** The browser only decides what to show. The server must check the user's **role** and **plan** on every request (who may add questions, who may open System Design).
5. **Remove the demo.** Delete the demo users from `src/data/users.json`, the `demoAccounts`, the demo repository, and the simulated Google login. Turn off `VITE_DEMO_MODE`.
6. **Payments.** Add a payment provider (for example Stripe or Razorpay), with webhooks on the server that update the user's plan. The Plans page has a marked extension point.
7. **Operations.** Add logging and error tracking (Application Insights), backups for the database, and a privacy policy and terms page (needed once you collect personal data).
8. **CORS and security headers.** Allow only your site's address on the API, and consider adding a Content-Security-Policy header in `staticwebapp.config.json`.

## 11. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Blank page after deploy | Open the browser Console. Usually a wrong output folder (must be `dist`) or files uploaded into a subfolder instead of the root of `$web`. |
| Refreshing `/app/questions` gives 404 or an Azure error | Option A: make sure `staticwebapp.config.json` is in `dist/`. Option B: the 404 document must be `index.html` (section 4.1). |
| Old version still showing | Hard refresh (Ctrl+Shift+R). On blob storage, set `index.html` to `no-cache` (section 4.2). |
| GitHub Action fails | Read the log in the Actions tab. Run `npm ci`, `npm test`, `npm run build` locally to reproduce. |
| `git push` rejected after setting up Static Web Apps | Azure added a workflow file. Run `git pull --rebase`, then push again. |
| Blob site shows an access error (403) | Check that the Static website feature is on and that files are in the `$web` container. If anonymous access is disabled for the account, enable it for static websites in the storage account's settings. |
| Custom domain stuck on "validating" | The DNS record is missing or has not spread yet. Check it with an online DNS lookup tool and wait up to an hour. |
| Everyone appears logged in as the same Google user | Expected: Google login is simulated (section 1). |
| Data disappeared | It lives in the visitor's browser. Clearing site data, or using another browser or device, starts fresh. |
