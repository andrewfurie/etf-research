// src/lib/mockData.js
export const MOCK_SUMMARY = {
  SPY: {
    ticker: 'SPY',
    name: 'SPDR S&P 500 ETF Trust',
    price: 528.42,
    change: 1.23,
    changePct: 0.0023,
    aum: 548000000000,
    aumFmt: '548B',
    expenseRatio: 0.000945,
    yield: 0.0124,
    yieldFmt: '1.24%',
    nav: 528.31,
    category: 'Large Blend',
    family: 'SPDR State Street Global Advisors',
    description: 'The SPDR S&P 500 ETF Trust seeks to provide investment results that correspond to the price and yield of the S&P 500 Index.',
    topHoldings: [
      { ticker: 'NVDA', name: 'NVIDIA Corp', weight: 0.0621 },
      { ticker: 'MSFT', name: 'Microsoft Corp', weight: 0.0587 },
      { ticker: 'AAPL', name: 'Apple Inc', weight: 0.0543 },
      { ticker: 'AMZN', name: 'Amazon.com Inc', weight: 0.0389 },
      { ticker: 'META', name: 'Meta Platforms', weight: 0.0294 },
      { ticker: 'GOOGL', name: 'Alphabet Inc', weight: 0.0221 },
      { ticker: 'BRK.B', name: 'Berkshire Hathaway', weight: 0.0178 },
      { ticker: 'LLY', name: 'Eli Lilly and Co', weight: 0.0156 },
      { ticker: 'TSLA', name: 'Tesla Inc', weight: 0.0142 },
      { ticker: 'JPM', name: 'JPMorgan Chase', weight: 0.0138 },
    ],
  },
  QQQ: {
    ticker: 'QQQ',
    name: 'Invesco QQQ Trust (Nasdaq-100)',
    price: 444.18,
    change: -2.31,
    changePct: -0.0052,
    aum: 244000000000,
    aumFmt: '244B',
    expenseRatio: 0.002,
    yield: 0.0058,
    yieldFmt: '0.58%',
    nav: 444.05,
    category: 'Large Growth',
    family: 'Invesco',
    description: 'The Invesco QQQ Trust tracks the Nasdaq-100 Index, which includes the 100 largest non-financial companies listed on Nasdaq.',
    topHoldings: [
      { ticker: 'NVDA', name: 'NVIDIA Corp', weight: 0.0892 },
      { ticker: 'AAPL', name: 'Apple Inc', weight: 0.0831 },
      { ticker: 'MSFT', name: 'Microsoft Corp', weight: 0.0784 },
      { ticker: 'AMZN', name: 'Amazon.com Inc', weight: 0.0512 },
      { ticker: 'TSLA', name: 'Tesla Inc', weight: 0.0411 },
      { ticker: 'META', name: 'Meta Platforms', weight: 0.0398 },
      { ticker: 'GOOGL', name: 'Alphabet Inc', weight: 0.0312 },
      { ticker: 'COST', name: 'Costco Wholesale', weight: 0.0287 },
      { ticker: 'NFLX', name: 'Netflix Inc', weight: 0.0241 },
      { ticker: 'AVGO', name: 'Broadcom Inc', weight: 0.0198 },
    ],
  },
};

// Generate realistic-looking chart points for any ticker + range
export function generateMockChart(ticker, range = '1y') {
  const cfgMap = {
    '1d':  { points: 78,  stepMins: 5,   volatility: 0.0008 },
    '1wk': { points: 5,   stepMins: 1440, volatility: 0.012 },
    '1mo': { points: 30,  stepMins: 1440, volatility: 0.012 },
    '3mo': { points: 65,  stepMins: 1440, volatility: 0.012 },
    '6mo': { points: 26,  stepMins: 10080, volatility: 0.018 },
    '1y':  { points: 52,  stepMins: 10080, volatility: 0.022 },
    '2y':  { points: 104, stepMins: 10080, volatility: 0.025 },
    '5y':  { points: 260, stepMins: 10080, volatility: 0.028 },
  };

  const cfg = cfgMap[range] ?? cfgMap['1y'];
  const basePrice = MOCK_SUMMARY[ticker]?.price ?? 150;
  let price = basePrice * 0.88;
  const now = new Date();
  const points = [];

  for (let i = cfg.points; i >= 0; i--) {
    const date = new Date(now.getTime() - i * cfg.stepMins * 60000);
    price = price * (1 + (Math.random() - 0.46) * cfg.volatility);
    const label = range === '1d'
      ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      : date.toISOString().split('T')[0];
    points.push({ date: label, close: Math.round(price * 100) / 100 });
  }

  const first = points[0].close;
  const last = points[points.length - 1].close;
  const ret = Math.round(((last - first) / first) * 10000) / 100;

  return { ticker, range, points, ytdReturn: ret, oneYearReturn: ret };
}

export const MOCK_PERF = {
  NVDA:  { symbol: 'NVDA',  name: 'NVIDIA Corp',         currentPrice: 875.40, ytdReturn: 18.4,  oneYearReturn: 184.2, dayChangePct: 2.31  },
  MSFT:  { symbol: 'MSFT',  name: 'Microsoft Corp',       currentPrice: 415.20, ytdReturn: 12.1,  oneYearReturn: 28.4,  dayChangePct: 0.42  },
  AAPL:  { symbol: 'AAPL',  name: 'Apple Inc',            currentPrice: 189.30, ytdReturn: 6.8,   oneYearReturn: 14.2,  dayChangePct: -0.31 },
  AMZN:  { symbol: 'AMZN',  name: 'Amazon.com Inc',       currentPrice: 198.10, ytdReturn: 22.3,  oneYearReturn: 48.1,  dayChangePct: 1.12  },
  META:  { symbol: 'META',  name: 'Meta Platforms',       currentPrice: 512.40, ytdReturn: 31.2,  oneYearReturn: 172.3, dayChangePct: 1.84  },
  TSLA:  { symbol: 'TSLA',  name: 'Tesla Inc',            currentPrice: 172.80, ytdReturn: -18.6, oneYearReturn: -24.1, dayChangePct: -2.14 },
  GOOGL: { symbol: 'GOOGL', name: 'Alphabet Inc',         currentPrice: 162.30, ytdReturn: 9.4,   oneYearReturn: 42.1,  dayChangePct: 0.28  },
  JPM:   { symbol: 'JPM',   name: 'JPMorgan Chase',       currentPrice: 198.20, ytdReturn: 14.2,  oneYearReturn: 38.4,  dayChangePct: 0.91  },
  LLY:   { symbol: 'LLY',   name: 'Eli Lilly and Co',     currentPrice: 742.10, ytdReturn: 28.4,  oneYearReturn: 112.3, dayChangePct: 1.24  },
  AVGO:  { symbol: 'AVGO',  name: 'Broadcom Inc',         currentPrice: 1342.1, ytdReturn: 42.1,  oneYearReturn: 98.4,  dayChangePct: 2.84  },
  COST:  { symbol: 'COST',  name: 'Costco Wholesale',     currentPrice: 712.40, ytdReturn: 8.2,   oneYearReturn: 42.8,  dayChangePct: 0.14  },
  NFLX:  { symbol: 'NFLX',  name: 'Netflix Inc',          currentPrice: 612.80, ytdReturn: 24.1,  oneYearReturn: 84.2,  dayChangePct: 1.42  },
  'BRK.B': { symbol: 'BRK.B', name: 'Berkshire Hathaway', currentPrice: 384.20, ytdReturn: 12.8,  oneYearReturn: 24.1,  dayChangePct: 0.32  },
};

export const MOCK_NEWS = {
  NVDA: [
    { title: 'NVIDIA announces next-gen Blackwell Ultra chips for data centers', url: '#', source: 'Reuters',    publishedAt: new Date(Date.now() - 7200000).toISOString() },
    { title: 'NVIDIA revenue beats estimates as AI chip demand accelerates',      url: '#', source: 'Bloomberg',  publishedAt: new Date(Date.now() - 86400000).toISOString() },
    { title: 'Jensen Huang addresses supply chain constraints at GTC 2025',       url: '#', source: 'The Verge',  publishedAt: new Date(Date.now() - 259200000).toISOString() },
  ],
  MSFT: [
    { title: 'Microsoft Copilot+ expands with new AI features in Windows',        url: '#', source: 'CNBC',       publishedAt: new Date(Date.now() - 14400000).toISOString() },
    { title: 'Azure cloud growth accelerates, Microsoft raises FY guidance',       url: '#', source: 'WSJ',        publishedAt: new Date(Date.now() - 172800000).toISOString() },
  ],
  AAPL: [
    { title: 'Apple Intelligence rollout expands ahead of WWDC 2025',             url: '#', source: '9to5Mac',    publishedAt: new Date(Date.now() - 21600000).toISOString() },
    { title: 'iPhone 17 Pro production ramps up, supply chain signals strong launch', url: '#', source: 'Bloomberg', publishedAt: new Date(Date.now() - 86400000).toISOString() },
  ],
  DEFAULT: [
    { title: 'Earnings beat estimates as revenue growth surprises to the upside', url: '#', source: 'Bloomberg',  publishedAt: new Date(Date.now() - 86400000).toISOString() },
    { title: 'Analyst upgrades to Buy, raises price target 15%',                  url: '#', source: 'Barclays',   publishedAt: new Date(Date.now() - 172800000).toISOString() },
    { title: 'Company reports strong quarterly results amid market volatility',    url: '#', source: 'Reuters',    publishedAt: new Date(Date.now() - 259200000).toISOString() },
  ],
};