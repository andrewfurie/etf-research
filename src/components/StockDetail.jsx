// src/components/StockDetail.jsx
// Full-width panel that appears below the holdings table when a stock is selected
// Left: price chart with range toggles   Right: news headlines

import { useEffect, useState } from 'react';
import { ExternalLink, Newspaper, X, TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchNews, fetchHoldingChart } from '../lib/api';
import { fmtDate, fmtPct, fmtPrice } from '../lib/utils';

const RANGES = ['1d', '1wk', '1mo', '3mo', '6mo', '1y'];
const RANGE_LABELS = { '1d':'1D','1wk':'1W','1mo':'1M','3mo':'3M','6mo':'6M','1y':'1Y' };

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="ct-date">{label}</div>
      <div className="ct-price">{fmtPrice(payload[0].value)}</div>
    </div>
  );
};

export default function StockDetail({ holding, onClose }) {
  const [chartData,    setChartData]    = useState(null);
  const [chartRange,   setChartRange]   = useState('1mo');
  const [chartLoading, setChartLoading] = useState(true);

  const [news,        setNews]        = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError,   setNewsError]   = useState(null);

  // Reload chart when holding or range changes
  useEffect(() => {
    if (!holding?.ticker) return;
    setChartLoading(true);
    setChartData(null);
    fetchHoldingChart(holding.ticker, chartRange)
      .then(data => { setChartData(data); setChartLoading(false); })
      .catch(()  => { setChartLoading(false); });
  }, [holding?.ticker, chartRange]);

  // Reload news when holding changes
  useEffect(() => {
    if (!holding?.ticker) return;
    setNewsLoading(true);
    setNewsError(null);
    setNews([]);
    fetchNews(holding.ticker)
      .then(data => { setNews(data.articles ?? []); setNewsLoading(false); })
      .catch(err  => { setNewsError(err.message);   setNewsLoading(false); });
  }, [holding?.ticker]);

  const ytdPos = (holding?.ytdReturn    ?? 0) >= 0;
  const dayPos = (holding?.dayChangePct ?? 0) >= 0;

  const chartFirst = chartData?.points?.[0]?.close;
  const chartLast  = chartData?.points?.[chartData?.points?.length - 1]?.close;
  const chartUp    = chartFirst != null && chartLast != null ? chartLast >= chartFirst : true;
  const chartColor = chartUp ? '#16a34a' : '#dc2626';
  const gradId     = chartUp ? 'sdGradUp' : 'sdGradDown';

  const labelEvery = Math.max(1, Math.floor((chartData?.points?.length ?? 0) / 5));

  return (
    <div className="card stock-detail">

      {/* ── Header row ── */}
      <div className="sd-header">
        <div className="sd-header-left">
          <div className="sd-title-row">
            <span className="sd-ticker">{holding.ticker}</span>
            <span className="sd-name">{holding.fullName || holding.name}</span>
          </div>
          <div className="sd-pills">
            {holding.weight       != null && <span className="meta-pill">Weight: {holding.weight.toFixed(2)}%</span>}
            {holding.currentPrice != null && <span className="meta-pill">Price: {fmtPrice(holding.currentPrice)}</span>}
            {holding.dayChangePct != null && (
              <span className={`meta-pill ${dayPos ? 'pos' : 'neg'}`}>
                {dayPos ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
                Today: {fmtPct(holding.dayChangePct)}
              </span>
            )}
            {holding.ytdReturn != null && (
              <span className={`meta-pill ${ytdPos ? 'pos' : 'neg'}`}>
                YTD: {fmtPct(holding.ytdReturn)}
              </span>
            )}
            {holding.ytdContrib != null && (
              <span className={`meta-pill ${ytdPos ? 'pos' : 'neg'}`}>
                ETF Contrib: {holding.ytdContrib >= 0 ? '+' : ''}{holding.ytdContrib.toFixed(4)}%
              </span>
            )}
          </div>
        </div>
        <button className="icon-btn" onClick={onClose} title="Close"><X size={16}/></button>
      </div>

      {/* ── Body: chart left, news right ── */}
      <div className="sd-body">

        {/* Chart column */}
        <div className="sd-chart-col">
          <div className="sd-chart-header">
            <span className="sd-chart-title">{holding.ticker} Price</span>
            <div className="range-tabs">
              {RANGES.map(r => (
                <button
                  key={r}
                  className={`range-tab ${chartRange === r ? 'active' : ''}`}
                  onClick={() => setChartRange(r)}
                >
                  {RANGE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>

          {chartLoading && (
            <div className="sd-chart-loading"><div className="spinner"/></div>
          )}

          {!chartLoading && chartData?.points?.length > 0 && (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sdGradUp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#16a34a" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="sdGradDown" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#dc2626" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#888' }}
                  axisLine={false} tickLine={false}
                  tickFormatter={(val, i) => i % labelEvery === 0 ? val : ''}
                />
                <YAxis
                  domain={['auto','auto']}
                  tick={{ fontSize: 11, fill: '#888' }}
                  axisLine={false} tickLine={false}
                  tickFormatter={v => `$${v.toFixed(0)}`}
                  width={52}
                />
                <Tooltip content={<ChartTooltip/>}/>
                <Area
                  type="monotone" dataKey="close"
                  stroke={chartColor} strokeWidth={2}
                  fill={`url(#${gradId})`} dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {!chartLoading && !chartData?.points?.length && (
            <div className="sd-chart-loading" style={{color:'var(--text-tertiary)',fontSize:13}}>
              No chart data available
            </div>
          )}
        </div>

        {/* News column */}
        <div className="sd-news-col">
          <div className="sd-news-header">Recent News</div>

          {newsLoading && (
            <div className="news-loading"><div className="spinner"/><span>Loading…</span></div>
          )}
          {newsError && (
            <div className="news-error"><Newspaper size={18}/><span>Could not load news</span></div>
          )}
          {!newsLoading && !newsError && news.length === 0 && (
            <div className="news-empty"><Newspaper size={18}/><span>No recent news for {holding.ticker}</span></div>
          )}

          <div className="sd-news-list">
            {news.map((article, i) => (
              <a
                key={i}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="news-item"
              >
                <div className="news-item-body">
                  <div className="news-meta-row">
                    <span className="news-source">{article.source}</span>
                    <span className="news-age">{fmtDate(article.publishedAt)}</span>
                  </div>
                  <div className="news-headline">{article.title}</div>
                </div>
                <ExternalLink size={13} className="news-link-icon"/>
              </a>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}