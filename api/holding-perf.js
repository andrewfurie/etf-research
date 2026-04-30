// api/holding-perf.js
import { yahooFetch, getYahooCreds, yahooHeaders } from './_yahoo.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { tickers } = req.query;
  if (!tickers) return res.status(400).json({ error: 'tickers required' });

  const symbols = tickers.toUpperCase().split(',').map(t => t.trim()).filter(Boolean).slice(0, 20);

  try {
    // Get creds once, reuse for all parallel requests
    const { crumb, cookie } = await getYahooCreds();
    const headers = yahooHeaders(cookie);

    const results = await Promise.allSettled(
      symbols.map(symbol => fetchPerf(symbol, crumb, headers))
    );

    const out = {};
    results.forEach((r, i) => {
      out[symbols[i]] = r.status === 'fulfilled' ? r.value : { error: r.reason?.message ?? 'failed' };
    });

    return res.status(200).json(out);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function fetchPerf(symbol, crumb, headers) {
  const chartUrl = `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?range=1y&interval=1wk&includeAdjustedClose=true&crumb=${encodeURIComponent(crumb)}`;
  const chartRes = await fetch(chartUrl, { headers });
  if (!chartRes.ok) throw new Error(`Chart HTTP ${chartRes.status}`);

  const chartData = await chartRes.json();
  const result = chartData?.chart?.result?.[0];
  if (!result) throw new Error('No chart data');

  const timestamps = result.timestamp || [];
  const closes = result.indicators?.adjclose?.[0]?.adjclose || result.indicators?.quote?.[0]?.close || [];

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1).getTime() / 1000;
  const ytdStartIdx = timestamps.findIndex(t => t >= startOfYear);
  const ytdStart = ytdStartIdx >= 0 ? closes[ytdStartIdx] : closes[0];
  const currentPrice = closes[closes.length - 1];

  const ytdReturn = ytdStart && currentPrice
    ? Math.round(((currentPrice - ytdStart) / ytdStart) * 10000) / 100 : null;
  const oneYearReturn = closes[0] && currentPrice
    ? Math.round(((currentPrice - closes[0]) / closes[0]) * 10000) / 100 : null;

  // Get name and day change
  const quoteUrl = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=price&crumb=${encodeURIComponent(crumb)}`;
  const quoteRes = await fetch(quoteUrl, { headers });

  let name = symbol;
  let dayChangePct = null;

  if (quoteRes.ok) {
    const quoteData = await quoteRes.json();
    const qResult = quoteData?.quoteSummary?.result?.[0];
    if (qResult) {
      name = qResult.price?.longName || qResult.price?.shortName || symbol;
      dayChangePct = qResult.price?.regularMarketChangePercent?.raw ?? null;
      if (dayChangePct != null) dayChangePct = Math.round(dayChangePct * 10000) / 100;
    }
  }

  return {
    symbol,
    name,
    currentPrice: currentPrice ? Math.round(currentPrice * 100) / 100 : null,
    ytdReturn,
    oneYearReturn,
    dayChangePct,
  };
}