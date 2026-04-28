// src/components/ETFHeader.jsx
import { fmtPrice, fmtPct, fmtBigNum } from '../lib/utils';

export default function ETFHeader({ summary, chart }) {
  const pos = (summary.changePct ?? 0) >= 0;
  const ytdPos = (chart?.ytdReturn ?? 0) >= 0;
  const oneYPos = (chart?.oneYearReturn ?? 0) >= 0;

  return (
    <div className="etf-header card">
      <div className="etf-header-top">
        <div>
          <div className="etf-ticker">{summary.ticker}</div>
          <div className="etf-name">{summary.name}</div>
          {summary.category && <div className="etf-category">{summary.category} · {summary.family}</div>}
        </div>
        <div className="etf-price-block">
          <div className="etf-price">{fmtPrice(summary.price)}</div>
          <div className={`etf-change ${pos ? 'pos' : 'neg'}`}>
            {fmtPct(summary.changePct)} today
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        <Metric label="YTD Return" value={fmtPct(chart?.ytdReturn)} color={ytdPos ? 'pos' : 'neg'} />
        <Metric label="1Y Return" value={fmtPct(chart?.oneYearReturn)} color={oneYPos ? 'pos' : 'neg'} />
        <Metric label="AUM" value={fmtBigNum(summary.aum)} />
        <Metric label="Expense Ratio" value={summary.expenseRatio != null ? `${(summary.expenseRatio * 100).toFixed(2)}%` : '—'} />
        <Metric label="Div Yield" value={summary.yieldFmt ?? '—'} />
        <Metric label="NAV" value={summary.nav ? fmtPrice(summary.nav) : '—'} />
      </div>

      {summary.description && (
        <p className="etf-desc">{summary.description.slice(0, 280)}{summary.description.length > 280 ? '…' : ''}</p>
      )}
    </div>
  );
}

function Metric({ label, value, color }) {
  return (
    <div className="metric">
      <div className="metric-label">{label}</div>
      <div className={`metric-value ${color ?? ''}`}>{value}</div>
    </div>
  );
}
