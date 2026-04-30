// src/lib/mockData.js
// Mock data structured to exactly match FMP API responses
// Fields match what server.py returns after processing FMP data

export const MOCK_SUMMARY = {
  SPY: {
    ticker: 'SPY',
    name: 'State Street SPDR S&P 500 ETF Trust',
    price: 715.20,
    change: 3.62,
    changePct: 0.509,            // changePercentage from FMP quote — decimal percent e.g. 0.509 = 0.509%
    previousClose: 711.58,
    volume: 23032379,
    expenseRatio: 0.09,          // from /etf/info — already a percentage e.g. 0.09 = 0.09%
    aum: 724286810000,           // assetsUnderManagement from /etf/info — raw number in dollars
    nav: 711.53,                 // from /etf/info
    yield: 0.0124,               // computed: annual_div / price as a decimal fraction
    yieldFmt: '1.24%',
    category: 'Equity',          // assetClass from /etf/info
    family: 'SPDR',              // etfCompany from /etf/info
    description: 'The State Street SPDR S&P 500 ETF Trust seeks to provide investment results that, before expenses, correspond generally to the price and yield performance of the S&P 500 Index. The S&P 500 Index is a diversified large cap U.S. index that holds companies across all eleven GICS sectors.',
    topHoldings: [
      // weight is a fraction from FMP e.g. 0.08449 = 8.449%
      // name is all-caps from FMP e.g. "NVIDIA CORP"
      // ticker is the holding's symbol from FMP /etf/holdings asset field
      { ticker: 'NVDA',  name: 'NVIDIA CORP',               weight: 0.08449 },
      { ticker: 'AAPL',  name: 'APPLE INC',                  weight: 0.06482 },
      { ticker: 'MSFT',  name: 'MICROSOFT CORP',             weight: 0.05199 },
      { ticker: 'AMZN',  name: 'AMAZON.COM INC',             weight: 0.04138 },
      { ticker: 'GOOGL', name: 'ALPHABET INC CL A',          weight: 0.03321 },
      { ticker: 'AVGO',  name: 'BROADCOM INC',               weight: 0.03092 },
      { ticker: 'GOOG',  name: 'ALPHABET INC CL C',          weight: 0.02651 },
      { ticker: 'META',  name: 'META PLATFORMS INC CLASS A', weight: 0.02395 },
      { ticker: 'TSLA',  name: 'TESLA INC',                  weight: 0.01725 },
      { ticker: 'BRK-B', name: 'BERKSHIRE HATHAWAY INC CL B',weight: 0.01430 },
      { ticker: 'JPM',   name: 'JPMORGAN CHASE + CO',        weight: 0.01370 },
      { ticker: 'LLY',   name: 'ELI LILLY + CO',             weight: 0.01130 },
      { ticker: 'XOM',   name: 'EXXON MOBIL CORP',           weight: 0.01026 },
      { ticker: 'MU',    name: 'MICRON TECHNOLOGY INC',      weight: 0.00926 },
      { ticker: 'WMT',   name: 'WALMART INC',                weight: 0.00912 },
      { ticker: 'JNJ',   name: 'JOHNSON + JOHNSON',          weight: 0.00896 },
      { ticker: 'AMD',   name: 'ADVANCED MICRO DEVICES',     weight: 0.00860 },
      { ticker: 'V',     name: 'VISA INC CLASS A SHARES',    weight: 0.00848 },
      { ticker: 'COST',  name: 'COSTCO WHOLESALE CORP',      weight: 0.00720 },
      { ticker: 'MA',    name: 'MASTERCARD INC   A',         weight: 0.00675 },
      { ticker: 'INTC',  name: 'INTEL CORP',                 weight: 0.00647 },
      { ticker: 'NFLX',  name: 'NETFLIX INC',                weight: 0.00636 },
      { ticker: 'CAT',   name: 'CATERPILLAR INC',            weight: 0.00621 },
      { ticker: 'CVX',   name: 'CHEVRON CORP',               weight: 0.00576 },
      { ticker: 'ABBV',  name: 'ABBVIE INC',                 weight: 0.00570 },
    ],
  },
  QQQ: {
    ticker: 'QQQ',
    name: 'Invesco QQQ Trust',
    price: 472.35,
    change: -1.84,
    changePct: -0.388,
    previousClose: 474.19,
    volume: 41823004,
    expenseRatio: 0.20,
    aum: 244000000000,
    nav: 472.21,
    yield: 0.0058,
    yieldFmt: '0.58%',
    category: 'Equity',
    family: 'Invesco',
    description: 'The Invesco QQQ Trust is an exchange-traded fund based on the Nasdaq-100 Index. The fund will be invested in and will hold the securities in the index. The index includes 100 of the largest domestic and international non-financial companies listed on the Nasdaq Stock Market.',
    topHoldings: [
      { ticker: 'NVDA',  name: 'NVIDIA CORP',               weight: 0.08921 },
      { ticker: 'AAPL',  name: 'APPLE INC',                  weight: 0.08312 },
      { ticker: 'MSFT',  name: 'MICROSOFT CORP',             weight: 0.07840 },
      { ticker: 'AMZN',  name: 'AMAZON.COM INC',             weight: 0.05124 },
      { ticker: 'TSLA',  name: 'TESLA INC',                  weight: 0.04112 },
      { ticker: 'META',  name: 'META PLATFORMS INC CLASS A', weight: 0.03980 },
      { ticker: 'GOOGL', name: 'ALPHABET INC CL A',          weight: 0.03124 },
      { ticker: 'COST',  name: 'COSTCO WHOLESALE CORP',      weight: 0.02870 },
      { ticker: 'NFLX',  name: 'NETFLIX INC',                weight: 0.02410 },
      { ticker: 'AVGO',  name: 'BROADCOM INC',               weight: 0.01980 },
    ],
  },
};

// Generate realistic chart points matching FMP /historical-price-eod/full response
// which server.py transforms into {date: 'YYYY-MM-DD', close: float} points
export function generateMockChart(ticker, range = '1y') {
  const cfgMap = {
    '1d':  { points: 78,  stepMins: 5,    volatility: 0.0008 },
    '1wk': { points: 5,   stepMins: 1440, volatility: 0.012  },
    '1mo': { points: 30,  stepMins: 1440, volatility: 0.012  },
    '3mo': { points: 65,  stepMins: 1440, volatility: 0.012  },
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
    // 1D uses HH:MM format to match FMP 5min intraday response processed by server.py
    const label = range === '1d'
      ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      : date.toISOString().split('T')[0];
    points.push({ date: label, close: Math.round(price * 100) / 100 });
  }

  const first = points[0].close;
  const last  = points[points.length - 1].close;
  const ret   = Math.round(((last - first) / first) * 10000) / 100;

  return { ticker, range, points, ytdReturn: ret, oneYearReturn: ret };
}

// Mock holding performance — matches server.py holding-perf response structure
// name comes from FMP /profile companyName field (title case, not all caps)
// dayChangePct is changePercentage from FMP /quote
// ytdReturn and oneYearReturn are computed from /historical-price-eod/full
export const MOCK_PERF = {
  NVDA:  { symbol: 'NVDA',  name: 'NVIDIA Corporation',       currentPrice: 875.40, ytdReturn: 18.4,  oneYearReturn: 184.2, dayChangePct: 2.31  },
  AAPL:  { symbol: 'AAPL',  name: 'Apple Inc.',                currentPrice: 189.30, ytdReturn: 6.8,   oneYearReturn: 14.2,  dayChangePct: -0.31 },
  MSFT:  { symbol: 'MSFT',  name: 'Microsoft Corporation',     currentPrice: 415.20, ytdReturn: 12.1,  oneYearReturn: 28.4,  dayChangePct: 0.42  },
  AMZN:  { symbol: 'AMZN',  name: 'Amazon.com, Inc.',          currentPrice: 198.10, ytdReturn: 22.3,  oneYearReturn: 48.1,  dayChangePct: 1.12  },
  GOOGL: { symbol: 'GOOGL', name: 'Alphabet Inc.',             currentPrice: 162.30, ytdReturn: 9.4,   oneYearReturn: 42.1,  dayChangePct: 0.28  },
  AVGO:  { symbol: 'AVGO',  name: 'Broadcom Inc.',             currentPrice: 1342.1, ytdReturn: 42.1,  oneYearReturn: 98.4,  dayChangePct: 2.84  },
  GOOG:  { symbol: 'GOOG',  name: 'Alphabet Inc.',             currentPrice: 161.80, ytdReturn: 9.1,   oneYearReturn: 41.8,  dayChangePct: 0.25  },
  META:  { symbol: 'META',  name: 'Meta Platforms, Inc.',      currentPrice: 512.40, ytdReturn: 31.2,  oneYearReturn: 172.3, dayChangePct: 1.84  },
  TSLA:  { symbol: 'TSLA',  name: 'Tesla, Inc.',               currentPrice: 172.80, ytdReturn: -18.6, oneYearReturn: -24.1, dayChangePct: -2.14 },
  'BRK-B':{ symbol: 'BRK-B',name: 'Berkshire Hathaway Inc.',   currentPrice: 384.20, ytdReturn: 12.8,  oneYearReturn: 24.1,  dayChangePct: 0.32  },
  JPM:   { symbol: 'JPM',   name: 'JPMorgan Chase & Co.',      currentPrice: 198.20, ytdReturn: 14.2,  oneYearReturn: 38.4,  dayChangePct: 0.91  },
  LLY:   { symbol: 'LLY',   name: 'Eli Lilly and Company',     currentPrice: 742.10, ytdReturn: 28.4,  oneYearReturn: 112.3, dayChangePct: 1.24  },
  XOM:   { symbol: 'XOM',   name: 'Exxon Mobil Corporation',   currentPrice: 112.30, ytdReturn: 5.2,   oneYearReturn: 18.4,  dayChangePct: 0.64  },
  MU:    { symbol: 'MU',    name: 'Micron Technology, Inc.',   currentPrice: 94.14,  ytdReturn: 139.07,oneYearReturn: 201.3, dayChangePct: 3.21  },
  WMT:   { symbol: 'WMT',   name: 'Walmart Inc.',              currentPrice: 87.40,  ytdReturn: 16.3,  oneYearReturn: 42.1,  dayChangePct: 0.54  },
  JNJ:   { symbol: 'JNJ',   name: 'Johnson & Johnson',         currentPrice: 158.20, ytdReturn: 4.1,   oneYearReturn: 8.4,   dayChangePct: -0.21 },
  AMD:   { symbol: 'AMD',   name: 'Advanced Micro Devices, Inc.', currentPrice: 142.80, ytdReturn: 57.48, oneYearReturn: 89.2, dayChangePct: 4.12 },
  V:     { symbol: 'V',     name: 'Visa Inc.',                 currentPrice: 278.40, ytdReturn: 8.9,   oneYearReturn: 22.4,  dayChangePct: 0.38  },
  COST:  { symbol: 'COST',  name: 'Costco Wholesale Corporation', currentPrice: 712.40, ytdReturn: 8.2, oneYearReturn: 42.8, dayChangePct: 0.14  },
  MA:    { symbol: 'MA',    name: 'Mastercard Incorporated',   currentPrice: 482.10, ytdReturn: 11.4,  oneYearReturn: 28.1,  dayChangePct: 0.62  },
  INTC:  { symbol: 'INTC',  name: 'Intel Corporation',         currentPrice: 94.14,  ytdReturn: 139.07,oneYearReturn: 45.2,  dayChangePct: 1.84  },
  NFLX:  { symbol: 'NFLX',  name: 'Netflix, Inc.',             currentPrice: 612.80, ytdReturn: 24.1,  oneYearReturn: 84.2,  dayChangePct: 1.42  },
  CAT:   { symbol: 'CAT',   name: 'Caterpillar Inc.',          currentPrice: 342.10, ytdReturn: 23.95, oneYearReturn: 48.2,  dayChangePct: 1.21  },
  CVX:   { symbol: 'CVX',   name: 'Chevron Corporation',       currentPrice: 148.20, ytdReturn: 23.95, oneYearReturn: 12.4,  dayChangePct: 0.84  },
  ABBV:  { symbol: 'ABBV',  name: 'AbbVie Inc.',               currentPrice: 182.40, ytdReturn: 12.4,  oneYearReturn: 28.4,  dayChangePct: 0.41  },
};

// Mock news — matches FMP /stable/news/stock-latest response structure
// Fields: title, url, site (mapped to source), publishedDate (mapped to publishedAt)
export const MOCK_NEWS = {
  NVDA: [
    { title: 'NVIDIA announces next-gen Blackwell Ultra chips for data centers', url: 'https://reuters.com', source: 'Reuters', publishedAt: new Date(Date.now() - 7200000).toISOString() },
    { title: 'NVIDIA revenue beats estimates as AI chip demand accelerates in Q1', url: 'https://bloomberg.com', source: 'Bloomberg', publishedAt: new Date(Date.now() - 86400000).toISOString() },
    { title: 'Jensen Huang addresses supply chain at GTC 2026', url: 'https://theverge.com', source: 'The Verge', publishedAt: new Date(Date.now() - 259200000).toISOString() },
  ],
  AAPL: [
    { title: 'Apple Intelligence rollout expands with new language support', url: 'https://9to5mac.com', source: '9to5Mac', publishedAt: new Date(Date.now() - 21600000).toISOString() },
    { title: 'iPhone 17 Pro supply chain signals strong launch demand', url: 'https://bloomberg.com', source: 'Bloomberg', publishedAt: new Date(Date.now() - 86400000).toISOString() },
  ],
  MSFT: [
    { title: 'Microsoft Azure growth accelerates, company raises full-year guidance', url: 'https://wsj.com', source: 'WSJ', publishedAt: new Date(Date.now() - 14400000).toISOString() },
    { title: 'Microsoft Copilot+ reaches 50 million active users', url: 'https://cnbc.com', source: 'CNBC', publishedAt: new Date(Date.now() - 172800000).toISOString() },
  ],
  TSLA: [
    { title: 'Tesla quarterly deliveries miss analyst expectations amid pricing pressure', url: 'https://reuters.com', source: 'Reuters', publishedAt: new Date(Date.now() - 10800000).toISOString() },
    { title: 'Tesla energy storage division posts record quarter', url: 'https://bloomberg.com', source: 'Bloomberg', publishedAt: new Date(Date.now() - 172800000).toISOString() },
  ],
  DEFAULT: [
    { title: 'Earnings beat estimates as revenue growth surprises to the upside', url: 'https://bloomberg.com', source: 'Bloomberg', publishedAt: new Date(Date.now() - 86400000).toISOString() },
    { title: 'Analyst upgrades to Buy, raises price target citing strong fundamentals', url: 'https://barrons.com', source: "Barron's", publishedAt: new Date(Date.now() - 172800000).toISOString() },
    { title: 'Company reports strong quarterly results amid broader market volatility', url: 'https://reuters.com', source: 'Reuters', publishedAt: new Date(Date.now() - 259200000).toISOString() },
  ],
};