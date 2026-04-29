// src/lib/api.js
import { MOCK_SUMMARY, MOCK_PERF, MOCK_NEWS, generateMockChart } from './mockData';

// Set this to true to use fake data locally, false to hit real APIs
const USE_MOCK = true;

// ── Mock delay to simulate real network feel ──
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
  const interval = range === '1mo' ? '1d' : range === '3mo' ? '1d' : '1wk';
  const res = await fetch(`/api/etf-chart?ticker=${encodeURIComponent(ticker)}&range=${range}&interval=${interval}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
}

export async function fetchHoldingPerf(tickers) {
  if (USE_MOCK) {
    await delay(500);
    const out = {};
    tickers.forEach(t => {
      const key = t.replace('.', '_');
      out[t] = MOCK_PERF[t] || MOCK_PERF[key] || {
        symbol: t, name: t, currentPrice: 100,
        ytdReturn: (Math.random() - 0.4) * 40,
        oneYearReturn: (Math.random() - 0.4) * 60,
        dayChangePct: (Math.random() - 0.5) * 4,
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
    const articles = MOCK_NEWS[ticker.toUpperCase()] || MOCK_NEWS.DEFAULT;
    return { ticker, articles };
  }
  const res = await fetch(`/api/news?ticker=${encodeURIComponent(ticker)}`);
  if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
  return res.json();
}