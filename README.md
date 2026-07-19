# The Ledger — Wealth & Household Account

A personal finance dashboard, rebuilt from your Excel workbook as a web app.
Four tabs: **Dashboard**, **Monthly Tracker**, **Expenses**, **Insurance** — same structure and figures as the spreadsheet, with live charts.

Data is stored only in your browser (localStorage). Nothing is sent to a server, there's no backend, no login. Clearing your browser data clears the ledger.

## Run it locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

## Deploy to Vercel

**Option A — via GitHub (recommended)**
1. Push this folder to a new GitHub repository.
2. Go to https://vercel.com/new and import that repository.
3. Vercel auto-detects the Vite framework preset — build command `npm run build`, output directory `dist`. Click **Deploy**.

**Option B — via Vercel CLI**
```bash
npm install -g vercel
cd wealth-webapp
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

No environment variables or extra configuration are needed — it's a fully static site.

## Notes

- All figures mirror the Excel workbook: Monthly Tracker asset columns, invested/profit for MF & Stocks, Expenses (fixed annual items amortised monthly + a monthly log), and Insurance.
- Because storage is local to the browser, the app won't sync across devices. If you want that later, the next step would be a small database + login.
