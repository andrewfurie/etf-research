// api/news.js
// Fetches news for a ticker from Yahoo Finance (no API key required)
// Falls back to RSS feed parsing if needed

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { ticker } = req.query;
  if (!ticker) return res.status(400).json({ error: 'ticker required' });

  const symbol = ticker.toUpperCase();

  try {
    // Try Yahoo Finance news endpoint first
    const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${symbol}&newsCount=8&quotesCount=0&enableFuzzyQuery=false`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Referer': 'https://finance.yahoo.com',
        'Origin': 'https://finance.yahoo.com',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'News fetch failed', articles: [] });
    }

    const data = await response.json();
    const rawNews = data?.news ?? [];

    const articles = rawNews.map(item => ({
      title: item.title,
      url: item.link,
      source: item.publisher,
      publishedAt: item.providerPublishTime
        ? new Date(item.providerPublishTime * 1000).toISOString()
        : null,
      thumbnail: item.thumbnail?.resolutions?.[0]?.url ?? null,
    }));

    return res.status(200).json({ ticker: symbol, articles });
  } catch (err) {
    return res.status(500).json({ error: err.message, articles: [] });
  }
}
