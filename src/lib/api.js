// src/lib/api.js
import { MOCK_SUMMARY, MOCK_PERF, MOCK_NEWS, generateMockChart } from './mockData';

// ── Toggle this to switch between mock (local) and real (Vercel) data ──
const USE_MOCK = true;

const delay = (ms) => new Promise(r => setTimeout(r, ms));

export async function fetchETFSummary(ticker) {
  if (USE_MOCK) {
    await delay(400);
    const data = MOCK_SUMMARY[ticker.toUpperCase()];
    if (!data) throw new Error(`No mock data for ${ticker} — add it to mockData.js or set USE_MOCK=false`);
    return data;
  }
  const res = await fetch(`/api/etf-summary?ticker=${encodeURIComponent(ticker)}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
}

export async function fetchETFChart(ticker, range = '1y') {
  if (USE_MOCK) {
    await delay(300);
    return generateMockChart(ticker.toUpperCase(), range);
  }
  const intervalMap = { '1d': '5m', '1wk': '1d', '1mo': '1d', '3mo': '1d', '6mo': '1wk', '1y': '1wk', '2y': '1wk', '5y': '1wk' };
  const interval = intervalMap[range] ?? '1wk';
  const res = await fetch(`/api/etf-chart?ticker=${encodeURIComponent(ticker)}&range=${range}&interval=${interval}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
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
  const res = await fetch(`/api/holding-perf?tickers=${encodeURIComponent(tickers.join(','))}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
}

export async function fetchNews(ticker) {
  if (USE_MOCK) {
    await delay(300);
    const articles = MOCK_NEWS[ticker.toUpperCase()] ?? MOCK_NEWS.DEFAULT;
    return { ticker, articles };
  }
  const res = await fetch(`/api/news?ticker=${encodeURIComponent(ticker)}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
}

// Holding chart reuses the same etf-chart endpoint — works for any ticker
export async function fetchHoldingChart(ticker, range = '1mo') {
  if (USE_MOCK) {
    await delay(350);
    return generateMockChart(ticker.toUpperCase(), range);
  }
  const intervalMap = { '1d': '5m', '1wk': '1d', '1mo': '1d', '3mo': '1d', '6mo': '1wk', '1y': '1wk' };
  const interval = intervalMap[range] ?? '1d';
  const res = await fetch(`/api/etf-chart?ticker=${encodeURIComponent(ticker)}&range=${range}&interval=${interval}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
}