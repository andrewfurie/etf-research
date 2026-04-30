// src/components/NewsPanel.jsx
import { useEffect, useState } from 'react';
import { ExternalLink, Newspaper, X } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchNews, fetchHoldingChart } from '../lib/api';
import { fmtDate, fmtPct, fmtPrice } from '../lib/utils';

const CHART_RANGES = ['1d', '1wk', '1mo', '3mo', '6mo', '1y'];
const CHART_LABELS = { '1d':'1D','1wk':'1W','1mo':'1M','3mo':'3M','6mo':'6M','1y':'1Y' };

const MiniTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="ct-date">{label}</div>
      <div className="ct-price">{fmtPrice(payload[0].value)}</div>
    </div>
  );
};

export default function NewsPanel({ holding, onClose }) {
  const [news, setNews]             = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError]   = useState(null);

  const [chartData, setChartData]   = useState(null);
  const [chartRange, setChartRange] = useState('1mo');
  const [chartLoading, setChartLoading] = useState(true);

  // Load news whenever holding changes
  useEffect(() => {
    if (!holding?.ticker) return;
    setNewsLoading(true);
    setNewsError(null);
    setNews([]);
    fetchNews(holding.ticker)
      .then(data => { setNews(data.articles ?? []); setNewsLoading(false); })
      .catch(err  => { setNewsError(err.message);   setNewsLoading(false); });
  }, [holding?.ticker]);

  // Load chart whenever holding or range changes
  useEffect(() => {
    if (!holding?.ticker) return;
    setChartLoading(true);
    setChartData(null);
    fetchHoldingChart(holding.ticker, chartRange)
      .then(data => { setChartData(data); setChartLoading(false); })
      .catch(()  => { setChartLoading(false); });
  }, [holding?.ticker, chartRange]);

  const ytdPos   = (holding?.ytdReturn    ?? 0) >= 0;
  const dayPos   = (holding?.dayChangePct ?? 0) >= 0;

  // Chart color based on range return
  const chartFirst = chartData?.points?.[0]?.close;
  const chartLast  = chartData?.points?.[chartData.points.length - 1]?.close;
  const chartUp    = chartFirst != null && chartLast != null ? chartLast >= chartFirst : true;
  const chartColor = chartUp ? '#16a34a' : '#dc2626';
  const gradId     = chartUp ? 'hGradUp' : 'hGradDown';

  return (
    <div className="card news-panel">
      {/* ── Header ── */}
      <div className="card-header">
        <div className="news-holding-info">
          <span className="news-holding-ticker">{holding.ticker}</span>
          <span className="news-holding-name">{holding.fullName || holding.name}</span>
        </div>
        <div className="news-header-right">
          <span className={`perf-badge ${ytdPos ? 'pos' : 'neg'}`}>
            YTD {fmtPct(holding.ytdReturn)}
          </span>
          <button className="icon-btn" onClick={onClose}><X size={16} /></button>
        </div>
      </div>

      {/* ── Stat pills ── */}
      <div className="news-holding-meta">
        {holding.weight     != null && <span className="meta-pill">Weight: {holding.weight.toFixed(2)}%</span>}
        {holding.currentPrice != null && <span className="meta-pill">Price: ${holding.currentPrice.toFixed(2)}</span>}
        {holding.dayChangePct != null && (
          <span className={`meta-pill ${dayPos ? 'pos' : 'neg'}`}>Today: {fmtPct(holding.dayChangePct)}</span>
        )}
        {holding.ytdContrib != null && (
          <span className={`meta-pill ${ytdPos ? 'pos' : 'neg'}`}>
            YTD Contrib: {holding.ytdContrib >= 0 ? '+' : ''}{holding.ytdContrib.toFixed(4)}%
          </span>
        )}
      </div>

      {/* ── Mini price chart ── */}
      <div className="holding-chart-section">
        <div className="holding-chart-header">
          <span className="holding-chart-title">{holding.ticker} Price</span>
          <div className="range-tabs">
            {CHART_RANGES.map(r => (
              <button
                key={r}
                className={`range-tab ${chartRange === r ? 'active' : ''}`}
                onClick={() => setChartRange(r)}
              >
                {CHART_LABELS[r]}
              </button>
            ))}
          </div>
        </div>

        {chartLoading && (
          <div className="holding-chart-loading"><div className="spinner" /></div>
        )}

        {!chartLoading && chartData?.points?.length > 0 && (
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={chartData.points} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="hGradUp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#16a34a" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="hGradDown" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#dc2626" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#888' }} axisLine={false} tickLine={false}
                tickFormatter={(val, i) => {
                  const every = Math.max(1, Math.floor(chartData.points.length / 4));
                  return i % every === 0 ? val : '';
                }}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 10, fill: '#888' }}
                axisLine={false} tickLine={false}
                tickFormatter={v => `$${v.toFixed(0)}`}
                width={46}
              />
              <Tooltip content={<MiniTooltip />} />
              <Area type="monotone" dataKey="close" stroke={chartColor} strokeWidth={1.5}
                fill={`url(#${gradId})`} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── News list ── */}
      <div className="news-section-label">Recent News</div>
      <div className="news-list">
        {newsLoading && (
          <div className="news-loading"><div className="spinner" /><span>Loading news…</span></div>
        )}
        {newsError && (
          <div className="news-error"><Newspaper size={20} /><span>Could not load news: {newsError}</span></div>
        )}
        {!newsLoading && !newsError && news.length === 0 && (
          <div className="news-empty"><Newspaper size={20} /><span>No recent news found for {holding.ticker}</span></div>
        )}
        {news.map((article, i) => (
          <a key={i} href={article.url} target="_blank" rel="noopener noreferrer" className="news-item">
            <div className="news-item-body">
              <div className="news-meta-row">
                <span className="news-source">{article.source}</span>
                <span className="news-age">{fmtDate(article.publishedAt)}</span>
              </div>
              <div className="news-headline">{article.title}</div>
            </div>
            <ExternalLink size={13} className="news-link-icon" />
          </a>
        ))}
      </div>

      <p className="news-attribution">
        News from Yahoo Finance · Click headlines to read full articles
      </p>
    </div>
  );
}