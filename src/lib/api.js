// src/lib/api.js
import { MOCK_SUMMARY, MOCK_PERF, MOCK_NEWS, generateMockChart } from './mockData';

// ─────────────────────────────────────────────────────────────
// Toggle USE_MOCK:
//   true  → instant mock data, run with: npm run dev
//   false → live data from Python API, run with: npm run dev
//           (set VITE_API_URL in .env.local to your Railway URL)
// ─────────────────────────────────────────────────────────────
const USE_MOCK = false;

// Reads from .env.local during development, Vercel env vars in production
const PYTHON_API_URL = import.meta.env.VITE_API_URL ?? '';

const delay = (ms) => new Promise(r => setTimeout(r, ms));

async function apiFetch(path) {
  const url = `${PYTHON_API_URL}${path}`;
  const res = await fetch(url);
  if (!res.ok) {
    const e = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(e.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchETFSummary(ticker) {
  if (USE_MOCK) {
    await delay(400);
    const data = MOCK_SUMMARY[ticker.toUpperCase()];
    if (!data) throw new Error(`No mock data for ${ticker} — add it to mockData.js or set USE_MOCK=false`);
    return data;
  }
  return apiFetch(`/api/etf-summary?ticker=${encodeURIComponent(ticker)}`);
}

export async function fetchETFChart(ticker, range = '1y') {
  if (USE_MOCK) {
    await delay(300);
    return generateMockChart(ticker.toUpperCase(), range);
  }
  return apiFetch(`/api/etf-chart?ticker=${encodeURIComponent(ticker)}&range=${range}`);
}

export async function fetchHoldingPerf(tickers) {
  if (USE_MOCK) {
    await delay(500);
    const out = {};
    tickers.forEach(t => {
      out[t] = MOCK_PERF[t] ?? {
        symbol: t, name: t, currentPrice: 100,
        ytdReturn:     parseFloat(((Math.random() - 0.4) * 40).toFixed(2)),
        oneYearReturn: parseFloat(((Math.random() - 0.4) * 60).toFixed(2)),
        dayChangePct:  parseFloat(((Math.random() - 0.5) *  4).toFixed(2)),
      };
    });
    return out;
  }
  return apiFetch(`/api/holding-perf?tickers=${encodeURIComponent(tickers.join(','))}`);
}

export async function fetchNews(ticker) {
  if (USE_MOCK) {
    await delay(300);
    const articles = MOCK_NEWS[ticker.toUpperCase()] ?? MOCK_NEWS.DEFAULT;
    return { ticker, articles };
  }
  return apiFetch(`/api/news?ticker=${encodeURIComponent(ticker)}`);
}

export async function fetchHoldingChart(ticker, range = '1mo') {
  if (USE_MOCK) {
    await delay(350);
    return generateMockChart(ticker.toUpperCase(), range);
  }
  return apiFetch(`/api/etf-chart?ticker=${encodeURIComponent(ticker)}&range=${range}`);
}