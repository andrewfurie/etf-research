// api/etf-summary.js
import { yahooFetch } from './_yahoo.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { ticker } = req.query;
  if (!ticker) return res.status(400).json({ error: 'ticker required' });

  const symbol = ticker.toUpperCase();

  try {
    const modules = ['summaryDetail', 'defaultKeyStatistics', 'fundProfile', 'topHoldings', 'price'].join(',');
    const url = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=${modules}`;

    const response = await yahooFetch(url);

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Yahoo Finance error (${response.status})`, detail: text.slice(0, 300) });
    }

    const data = await response.json();
    const result = data?.quoteSummary?.result?.[0];
    if (!result) return res.status(404).json({ error: 'No data found for ticker' });

    const price    = result.price               || {};
    const summary  = result.summaryDetail       || {};
    const stats    = result.defaultKeyStatistics || {};
    const fund     = result.fundProfile         || {};
    const holdings = result.topHoldings         || {};

    return res.status(200).json({
      ticker:       symbol,
      name:         price.longName || price.shortName || symbol,
      price:        price.regularMarketPrice?.raw         ?? null,
      change:       price.regularMarketChange?.raw        ?? null,
      changePct:    price.regularMarketChangePercent?.raw ?? null,
      previousClose:price.regularMarketPreviousClose?.raw ?? null,
      volume:       price.regularMarketVolume?.raw        ?? null,
      expenseRatio: fund.annualReportExpenseRatio?.raw    ?? null,
      aum:          stats.totalAssets?.raw                ?? null,
      aumFmt:       stats.totalAssets?.fmt                ?? null,
      nav:          price.navPrice?.raw                   ?? null,
      yield:        summary.yield?.raw                    ?? null,
      yieldFmt:     summary.yield?.fmt                    ?? null,
      category:     fund.categoryName                     ?? null,
      family:       fund.family                           ?? null,
      description:  fund.longBusinessSummary              ?? null,
      topHoldings:  (holdings.holdings || []).map(h => ({
        ticker: h.symbol,
        name:   h.holdingName,
        weight: h.holdingPercent?.raw ?? null,
      })),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}