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
