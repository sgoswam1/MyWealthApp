# The Ledger — Wealth & Household Account

A personal finance dashboard, rebuilt from an Excel workbook as a web app.
Five tabs: **Dashboard**, **Insights**, **Monthly Tracker**, **Expenses**, **Insurance**.

## Run it locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173). Note: plain
`npm run dev` runs the frontend only — the `/api` serverless functions (used
for cross-device sync) don't run under this command. See "Testing sync
locally" below if you want to exercise them before deploying.

## Data storage: local-only by default, optional cross-device sync

Out of the box, this app stores everything in your browser's `localStorage`.
That means it works with **zero setup**, but data stays on one device/browser —
opening the same URL on your phone will show the original sample data, not
what you typed on your laptop, because each browser has its own separate storage.

To make your data follow you across devices, this app can sync through a tiny
serverless API (`/api/ledger`, `/api/health`) backed by a **Neon Postgres**
database on Vercel. If you skip the setup below, the app just keeps working
exactly as before, local-only — it checks `/api/health` once on load and
silently falls back if no database is configured or reachable.

### 1. Provision a Neon database on Vercel

1. In your Vercel project, go to **Storage** → **Create Database** (or **Marketplace**) → **Postgres (Neon)**.
2. Follow the prompts to create a database and connect it to this project.
3. Vercel auto-adds a `DATABASE_URL` environment variable (a pooled connection
   string) to your project. **That's the only variable this app needs** — no
   renaming, no `VITE_` prefix, because it's only ever read on the server side
   inside the `/api` functions, never bundled into the browser.
4. Redeploy so the new function picks up the variable.

That's it — no manual SQL step either. The `/api/ledger` function creates its
one table (`ledger_data`) automatically the first time it's called.

### 2. Using it

Once deployed with `DATABASE_URL` set, the first time you open the app it'll
ask you to either **create a new ledger** (generates a short access code like
`X7K2-QM4P-9RTB`) or **enter a code** from another device. Enter the same code
on your phone, laptop, etc. and they'll all read/write the same data. The
access code is stored in that browser's localStorage so you won't be asked
again on that device — there's a "Use a different code" option in the header
(next to the sync status) if you ever need to switch or check the code again.

**Honest security note:** this is intentionally lightweight — a shared code,
not a real login system. It's enough to keep casual visitors out, but anyone
who obtains the code can read and edit the data. Don't reuse a real password
as your code, and don't share it the way you wouldn't share a password.

### Testing sync locally

Plain `vite dev` doesn't run Vercel functions, so `/api/*` calls will just
404 and the app will (correctly) behave as local-only. To actually exercise
sync locally:

```bash
npm install -g vercel
vercel link          # link this folder to your Vercel project (one-time)
vercel env pull .env # pulls DATABASE_URL and any other project env vars
vercel dev           # runs both the frontend AND /api functions locally
```

Otherwise, just test sync directly on a deployed preview/production URL —
that's the simplest option and needs no extra tooling.

## Deploy to Vercel

**Option A — via GitHub (recommended)**
1. Push this folder to a new GitHub repository.
2. Go to https://vercel.com/new and import that repository.
3. Vercel auto-detects the Vite framework preset for the frontend, and the
   `/api` folder as serverless functions — no extra config needed.
4. If you want sync, provision the Neon database first (see above), or add it
   any time after and just redeploy.
5. Click **Deploy**.

**Option B — via Vercel CLI**
```bash
npm install -g vercel
cd wealth-webapp
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

## Notes

- All figures mirror the original Excel workbook: Monthly Tracker asset columns, invested/profit for MF & Stocks, Expenses (fixed annual items amortised monthly + a monthly log), and Insurance.
- Without a database configured, the app is fully local-only (no network calls at all beyond loading the page, its fonts, and one harmless `/api/health` check).
- The database connection string never reaches the browser — it's only read inside the two small serverless functions in `/api`.
