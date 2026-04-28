# ETF Research App

A full-stack React app for ETF analysis — holdings breakdown, price performance, and real-time news for every position. Built entirely on **free, unlimited APIs** with no API keys required.

---

## What It Does

- **ETF Overview** — price, day change, YTD return, AUM, expense ratio, dividend yield
- **Price Chart** — interactive area chart with 1mo / 3mo / 6mo / 1y / 2y / 5y ranges
- **Holdings Table** — top holdings with portfolio weights, tabs for top performers / laggards / all
- **Per-Holding Performance** — YTD return, day change, current price fetched live for every position
- **News Panel** — click any holding to see recent news headlines sourced from Yahoo Finance

---

## Tech Stack

| Layer | Technology | Cost |
|---|---|---|
| Frontend | React 18 + Vite | Free |
| Styling | Plain CSS (no framework) | Free |
| Charts | Recharts | Free |
| Backend/Proxy | Vercel Serverless Functions | Free (100GB-hrs/mo) |
| ETF Data | Yahoo Finance (unofficial API) | Free, unlimited |
| News | Yahoo Finance news search | Free, unlimited |
| Hosting | Vercel | Free |

> **Why a backend proxy?** Yahoo Finance blocks direct browser requests (CORS). The 4 serverless functions in `/api` act as a thin proxy, adding the correct headers. They do zero computation and cost essentially nothing on Vercel's free tier.

---

## Local Development

### Prerequisites

- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **npm** (comes with Node)
- **Vercel CLI** (optional, for running serverless functions locally)

### 1. Install dependencies

```bash
cd etf-research
npm install
```

### 2a. Run frontend only (mock API / quick preview)

```bash
npm run dev
```

Opens at `http://localhost:5173`. **Note:** API calls will fail without the backend running — see 2b.

### 2b. Run with full API (recommended)

Install the Vercel CLI once:
```bash
npm install -g vercel
```

Then run everything together:
```bash
vercel dev
```

Opens at `http://localhost:3000`. This runs both the React frontend and the serverless `/api` functions locally. Yahoo Finance calls work correctly.

---

## Deploying to Vercel (Free, ~2 minutes)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
```

Create a new repo at [github.com/new](https://github.com/new), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/etf-research.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub (free)
2. Click **"Add New Project"**
3. Import your `etf-research` repository
4. Leave all settings at their defaults — Vercel auto-detects Vite
5. Click **Deploy**

That's it. Your app is live at `https://etf-research-xxx.vercel.app` in ~60 seconds.

### Step 3 — (Optional) Custom domain

In your Vercel project settings → Domains → add your domain. Free SSL included.

---

## Project Structure

```
etf-research/
├── api/                        # Vercel serverless functions (backend proxy)
│   ├── etf-summary.js          # Fetches ETF profile, AUM, expense ratio, top holdings
│   ├── etf-chart.js            # Fetches OHLCV price history for charts
│   ├── holding-perf.js         # Fetches YTD/1Y performance for individual holdings
│   └── news.js                 # Fetches news articles for a ticker
│
├── src/
│   ├── components/
│   │   ├── SearchBar.jsx       # Ticker search input + popular ETF chips
│   │   ├── ETFHeader.jsx       # Summary metrics (price, AUM, YTD, etc.)
│   │   ├── PriceChart.jsx      # Interactive area chart (Recharts)
│   │   ├── HoldingsTable.jsx   # Holdings with weight bars + performance tabs
│   │   └── NewsPanel.jsx       # News feed for a selected holding
│   ├── lib/
│   │   ├── api.js              # All fetch() calls to /api/* endpoints
│   │   └── utils.js            # Formatting helpers (fmtPct, fmtPrice, etc.)
│   ├── App.jsx                 # Root component, state management
│   ├── main.jsx                # React entry point
│   └── index.css               # All styles (CSS variables, light/dark mode)
│
├── public/
│   └── favicon.svg
│
├── index.html
├── vite.config.js              # Vite config + dev proxy to port 3001
├── vercel.json                 # Vercel routing rules
└── package.json
```

---

## API Endpoints

All 4 endpoints live in `/api/` and are called by the frontend via `/api/*`.

### `GET /api/etf-summary?ticker=SPY`
Returns ETF name, price, change %, AUM, expense ratio, yield, top holdings with weights.

### `GET /api/etf-chart?ticker=SPY&range=1y`
Returns weekly close prices for charting. `range` options: `1mo`, `3mo`, `6mo`, `1y`, `2y`, `5y`.

### `GET /api/holding-perf?tickers=AAPL,MSFT,NVDA`
Returns YTD return, 1Y return, day change %, and current price for up to 20 tickers. Batches requests in parallel.

### `GET /api/news?ticker=AAPL`
Returns up to 8 recent news articles (title, URL, source, published date) from Yahoo Finance search.

---

## Extending the App

### Add a sector breakdown chart
Fetch `summaryProfile` for each holding to get `sector`. Group by sector, sum weights, render a pie chart with Recharts `<PieChart>`.

### Add more ETF data sources
- **ETF.com** — better holdings data for some funds
- **iShares / Vanguard APIs** — official data for their own ETFs  
- **Alpha Vantage** — free tier with API key for fundamentals

### Add portfolio comparison
Let users add multiple ETFs side-by-side. Store state in `localStorage` or URL params.

### Export to CSV
```js
const csv = holdings.map(h => `${h.ticker},${h.weight},${h.ytdReturn}`).join('\n');
const blob = new Blob([csv], { type: 'text/csv' });
```

---

## Known Limitations

- **Holdings data**: Yahoo Finance's `topHoldings` module returns the top ~25 holdings for most ETFs, not the complete portfolio. For full holdings, you'd need a paid data provider or the fund company's official page.
- **Data freshness**: Yahoo Finance data is typically delayed 15 minutes for prices and updated daily for holdings.
- **Rate limits**: Yahoo Finance doesn't publish official rate limits, but the app batches requests and is designed to stay well within normal usage. For very high traffic, consider caching responses in Vercel KV (free tier available).
- **International ETFs**: Works best for US-listed ETFs. Some international tickers may have incomplete data.

---

## License

MIT — use freely for personal or commercial projects.
