// api/etf-chart.js
import { yahooFetch } from './_yahoo.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { ticker, range = '1y', interval = '1wk' } = req.query;
  if (!ticker) return res.status(400).json({ error: 'ticker required' });

  const symbol = ticker.toUpperCase();

  try {
    const url = `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?range=${range}&interval=${interval}&includeAdjustedClose=true`;
    const response = await yahooFetch(url);

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Yahoo Finance chart error (${response.status})`, detail: text.slice(0, 200) });
    }

    const data = await response.json();
    const result = data?.chart?.result?.[0];
    if (!result) return res.status(404).json({ error: 'No chart data found' });

    const timestamps = result.timestamp || [];
    const closes = result.indicators?.adjclose?.[0]?.adjclose
                || result.indicators?.quote?.[0]?.close
                || [];

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime() / 1000;
    const ytdStartIdx = timestamps.findIndex(t => t >= startOfYear);
    const ytdStart = ytdStartIdx >= 0 ? closes[ytdStartIdx] : closes[0];
    const last = closes[closes.length - 1];

    const ytdReturn = ytdStart && last ? Math.round(((last - ytdStart) / ytdStart) * 10000) / 100 : null;
    const oneYearReturn = closes[0] && last ? Math.round(((last - closes[0]) / closes[0]) * 10000) / 100 : null;

    const isIntraday = interval === '5m' || interval === '1m' || interval === '15m';
    const points = timestamps.map((t, i) => ({
      date: isIntraday
        ? new Date(t * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : new Date(t * 1000).toISOString().split('T')[0],
      close: closes[i] != null ? Math.round(closes[i] * 100) / 100 : null,
    })).filter(p => p.close != null);

    return res.status(200).json({ ticker: symbol, range, interval, points, ytdReturn, oneYearReturn, currency: result.meta?.currency ?? 'USD' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}