// api/holding-perf.js
// Fetches YTD performance for a list of ticker symbols using Yahoo Finance

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { tickers } = req.query;
  if (!tickers) return res.status(400).json({ error: 'tickers required (comma-separated)' });

  const symbols = tickers.toUpperCase().split(',').map(t => t.trim()).filter(Boolean).slice(0, 20);

  try {
    const results = await Promise.allSettled(
      symbols.map(symbol => fetchPerf(symbol))
    );

    const out = {};
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        out[symbols[i]] = r.value;
      } else {
        out[symbols[i]] = { error: r.reason?.message ?? 'failed' };
      }
    });

    return res.status(200).json(out);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function fetchPerf(symbol) {
  // Fetch 1 year of weekly data to compute YTD and 1Y returns
  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?range=1y&interval=1wk&includeAdjustedClose=true`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': 'application/json',
      'Referer': 'https://finance.yahoo.com',
      'Origin': 'https://finance.yahoo.com',
    },
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error('No data');

  const timestamps = result.timestamp || [];
  const closes = result.indicators?.adjclose?.[0]?.adjclose || result.indicators?.quote?.[0]?.close || [];

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1).getTime() / 1000;
  const ytdStartIdx = timestamps.findIndex(t => t >= startOfYear);
  const ytdStart = ytdStartIdx >= 0 ? closes[ytdStartIdx] : closes[0];
  const currentPrice = closes[closes.length - 1];

  const ytdReturn = (ytdStart && currentPrice)
    ? Math.round(((currentPrice - ytdStart) / ytdStart) * 10000) / 100
    : null;

  const oneYearReturn = (closes[0] && currentPrice)
    ? Math.round(((currentPrice - closes[0]) / closes[0]) * 10000) / 100
    : null;

  // Also grab current quote info
  const quoteUrl = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=price,summaryDetail`;
  const qRes = await fetch(quoteUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': 'application/json',
      'Referer': 'https://finance.yahoo.com',
      'Origin': 'https://finance.yahoo.com',
    },
  });

  let name = symbol;
  let sector = null;
  let marketCap = null;
  let dayChangePct = null;

  if (qRes.ok) {
    const qData = await qRes.json();
    const qResult = qData?.quoteSummary?.result?.[0];
    if (qResult) {
      name = qResult.price?.longName || qResult.price?.shortName || symbol;
      marketCap = qResult.price?.marketCap?.fmt ?? null;
      dayChangePct = qResult.price?.regularMarketChangePercent?.raw ?? null;
    }
  }

  return {
    symbol,
    name,
    currentPrice: currentPrice ? Math.round(currentPrice * 100) / 100 : null,
    ytdReturn,
    oneYearReturn,
    dayChangePct: dayChangePct != null ? Math.round(dayChangePct * 10000) / 100 : null,
    marketCap,
    sector,
  };
}
