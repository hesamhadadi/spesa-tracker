# Budgetino

Budgetino is a React + TypeScript PWA for scholarship and liquidity planning.

## Features

- Four-month scholarship budget planner with the current EUR 4,000 scenario.
- Monthly, one-time, grocery, fresh, campus, fixed, and life expense categories.
- Live calculations for planned spend, safe daily spend, free cash, and real expenses.
- First-of-month bulk shopping planner.
- Framer Motion UI, Recharts analytics, and offline-ready PWA setup.
- Optional MongoDB sync through the local Express API.

## Run

```bash
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`. The API runs on `http://localhost:4174`.

## Environment

Create `.env.local` from `.env.example` and set `MONGODB_URI`.

The app keeps instant local data in `localStorage`; MongoDB sync is triggered by the save button.

## Four-month example

Start with €4,000. Reserve €600 per month for rent, €25 per week for groceries
and €200 once for equipment. Budgetino counts four weeks per month, so the
full plan reserves €3,000 up front and leaves €1,000 free.

Enter these synthetic transactions in order. The extra expenses are outside
the reserved categories. Recording a planned payment again as an expense
would deduct it twice.

| Month | Income received | Extra expense | Free cash after entries |
| --- | ---: | ---: | ---: |
| 1 | €100 | €80 | €1,020 |
| 2 | €0 | €150 | €870 |
| 3 | €250 | €40 | €1,080 |
| 4 | €50 | €130 | €1,000 |

The [dashboard calculation](src/balance.ts) adds recorded income to opening
cash, then deducts the entire plan and recorded expenses. The final result is
€4,000 + €400 − €3,000 − €400 = **€1,000**. Each row shows the same four-month
plan after another batch of entries. The separate projection chart only
subtracts planned costs from available funds.

Run the [example test](balance.test.mjs) with Node.js 24 from the repository root.

```sh
node --test balance.test.mjs
```
