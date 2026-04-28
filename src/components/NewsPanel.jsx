// src/components/NewsPanel.jsx
import { useEffect, useState } from 'react';
import { ExternalLink, Newspaper, X } from 'lucide-react';
import { fetchNews } from '../lib/api';
import { fmtDate, fmtPct } from '../lib/utils';

export default function NewsPanel({ holding, onClose }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!holding?.ticker) return;
    setLoading(true);
    setError(null);
    setNews([]);

    fetchNews(holding.ticker)
      .then(data => {
        setNews(data.articles ?? []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [holding?.ticker]);

  const ytdPos = (holding?.ytdReturn ?? 0) >= 0;

  return (
    <div className="card news-panel">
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

      <div className="news-holding-meta">
        {holding.weight != null && (
          <span className="meta-pill">Weight: {holding.weight.toFixed(2)}%</span>
        )}
        {holding.dayChangePct != null && (
          <span className={`meta-pill ${(holding.dayChangePct >= 0) ? 'pos' : 'neg'}`}>
            Today: {fmtPct(holding.dayChangePct)}
          </span>
        )}
        {holding.currentPrice != null && (
          <span className="meta-pill">Price: ${holding.currentPrice.toFixed(2)}</span>
        )}
      </div>

      <div className="news-list">
        {loading && (
          <div className="news-loading">
            <div className="spinner" />
            <span>Loading news for {holding.ticker}…</span>
          </div>
        )}

        {error && (
          <div className="news-error">
            <Newspaper size={20} />
            <span>Could not load news: {error}</span>
          </div>
        )}

        {!loading && !error && news.length === 0 && (
          <div className="news-empty">
            <Newspaper size={20} />
            <span>No recent news found for {holding.ticker}</span>
          </div>
        )}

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
            <ExternalLink size={13} className="news-link-icon" />
          </a>
        ))}
      </div>

      <p className="news-attribution">
        News sourced from Yahoo Finance · Click headlines to read full articles
      </p>
    </div>
  );
}
