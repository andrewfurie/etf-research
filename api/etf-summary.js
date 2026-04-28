// api/etf-summary.js
// Vercel serverless function — proxies Yahoo Finance to avoid CORS

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { ticker } = req.query;
  if (!ticker) return res.status(400).json({ error: 'ticker required' });

  const symbol = ticker.toUpperCase();

  try {
    const modules = [
      'summaryProfile',
      'summaryDetail',
      'defaultKeyStatistics',
      'financialData',
      'assetProfile',
      'fundProfile',
      'topHoldings',
      'price',
    ].join(',');

    const url = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=${modules}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://finance.yahoo.com',
        'Origin': 'https://finance.yahoo.com',
      },
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: 'Yahoo Finance error', detail: text.slice(0, 200) });
    }

    const data = await response.json();
    const result = data?.quoteSummary?.result?.[0];
    if (!result) return res.status(404).json({ error: 'No data found for ticker' });

    const price = result.price || {};
    const summary = result.summaryDetail || {};
    const stats = result.defaultKeyStatistics || {};
    const fund = result.fundProfile || {};
    const holdings = result.topHoldings || {};

    const out = {
      ticker: symbol,
      name: price.longName || price.shortName || symbol,
      price: price.regularMarketPrice?.raw ?? null,
      change: price.regularMarketChange?.raw ?? null,
      changePct: price.regularMarketChangePercent?.raw ?? null,
      previousClose: price.regularMarketPreviousClose?.raw ?? null,
      volume: price.regularMarketVolume?.raw ?? null,
      avgVolume: summary.averageVolume?.raw ?? null,
      expenseRatio: fund.annualReportExpenseRatio?.raw ?? summary.annualReportExpenseRatio?.raw ?? null,
      aum: stats.totalAssets?.raw ?? null,
      aumFmt: stats.totalAssets?.fmt ?? null,
      nav: price.navPrice?.raw ?? null,
      yield: summary.yield?.raw ?? null,
      yieldFmt: summary.yield?.fmt ?? null,
      category: fund.categoryName ?? null,
      family: fund.family ?? null,
      description: fund.longBusinessSummary ?? result.summaryProfile?.longBusinessSummary ?? null,
      topHoldings: (holdings.holdings || []).map(h => ({
        ticker: h.symbol,
        name: h.holdingName,
        weight: h.holdingPercent?.raw ?? null,
      })),
      holdingsDate: holdings.maxAge ?? null,
    };

    return res.status(200).json(out);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
