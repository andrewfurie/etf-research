// api/etf-chart.js
// Returns OHLCV chart data for a given ticker and range

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { ticker, range = '1y', interval = '1wk' } = req.query;
  if (!ticker) return res.status(400).json({ error: 'ticker required' });

  const symbol = ticker.toUpperCase();

  try {
    const url = `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?range=${range}&interval=${interval}&includeAdjustedClose=true`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Referer': 'https://finance.yahoo.com',
        'Origin': 'https://finance.yahoo.com',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Yahoo Finance chart error' });
    }

    const data = await response.json();
    const result = data?.chart?.result?.[0];
    if (!result) return res.status(404).json({ error: 'No chart data found' });

    const timestamps = result.timestamp || [];
    const closes = result.indicators?.adjclose?.[0]?.adjclose || result.indicators?.quote?.[0]?.close || [];

    // Calculate YTD
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime() / 1000;
    const ytdStartIdx = timestamps.findIndex(t => t >= startOfYear);
    const ytdStart = ytdStartIdx >= 0 ? closes[ytdStartIdx] : closes[0];
    const ytdReturn = ytdStart ? ((closes[closes.length - 1] - ytdStart) / ytdStart) * 100 : null;

    // Calculate 1Y return
    const oneYearReturn = closes.length >= 2
      ? ((closes[closes.length - 1] - closes[0]) / closes[0]) * 100
      : null;

    const points = timestamps.map((t, i) => ({
      date: new Date(t * 1000).toISOString().split('T')[0],
      close: closes[i] != null ? Math.round(closes[i] * 100) / 100 : null,
    })).filter(p => p.close != null);

    return res.status(200).json({
      ticker: symbol,
      range,
      interval,
      points,
      ytdReturn: ytdReturn != null ? Math.round(ytdReturn * 100) / 100 : null,
      oneYearReturn: oneYearReturn != null ? Math.round(oneYearReturn * 100) / 100 : null,
      currency: result.meta?.currency ?? 'USD',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
