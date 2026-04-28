// src/lib/api.js
// All API calls go through these helpers.
// In dev: calls go to /api/* → Vite proxy → localhost:3001
// In prod (Vercel): /api/* → serverless functions

const BASE = import.meta.env.DEV ? '/api' : '/api';

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchETFSummary(ticker) {
  return get(`/etf-summary?ticker=${encodeURIComponent(ticker)}`);
}

export async function fetchETFChart(ticker, range = '1y') {
  const interval = range === '1mo' ? '1d' : range === '3mo' ? '1d' : '1wk';
  return get(`/etf-chart?ticker=${encodeURIComponent(ticker)}&range=${range}&interval=${interval}`);
}

export async function fetchHoldingPerf(tickers) {
  const joined = tickers.join(',');
  return get(`/holding-perf?tickers=${encodeURIComponent(joined)}`);
}

export async function fetchNews(ticker) {
  return get(`/news?ticker=${encodeURIComponent(ticker)}`);
}
