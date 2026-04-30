// api/news.js
import { yahooFetch } from './_yahoo.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { ticker } = req.query;
  if (!ticker) return res.status(400).json({ error: 'ticker required' });

  const symbol = ticker.toUpperCase();

  try {
    const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${symbol}&newsCount=8&quotesCount=0`;
    const response = await yahooFetch(url);

    if (!response.ok) {
      return res.status(response.status).json({ error: 'News fetch failed', articles: [] });
    }

    const data = await response.json();
    const articles = (data?.news ?? []).map(item => ({
      title:       item.title,
      url:         item.link,
      source:      item.publisher,
      publishedAt: item.providerPublishTime
        ? new Date(item.providerPublishTime * 1000).toISOString()
        : null,
    }));

    return res.status(200).json({ ticker: symbol, articles });
  } catch (err) {
    return res.status(500).json({ error: err.message, articles: [] });
  }
}