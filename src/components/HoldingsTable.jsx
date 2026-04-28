// src/components/HoldingsTable.jsx
import { useState } from 'react';
import { TrendingUp, TrendingDown, List, ChevronRight } from 'lucide-react';
import { fmtPct } from '../lib/utils';

const TABS = [
  { id: 'top', label: 'Top Performers', icon: TrendingUp },
  { id: 'bottom', label: 'Laggards', icon: TrendingDown },
  { id: 'all', label: 'All Holdings', icon: List },
];

export default function HoldingsTable({ holdings, perfData, onSelectHolding, selectedTicker }) {
  const [tab, setTab] = useState('top');

  // Merge weight data with performance data
  const enriched = holdings.map(h => {
    const perf = perfData?.[h.ticker];
    return {
      ...h,
      ytdReturn: perf?.ytdReturn ?? null,
      oneYearReturn: perf?.oneYearReturn ?? null,
      dayChangePct: perf?.dayChangePct ?? null,
      currentPrice: perf?.currentPrice ?? null,
      fullName: perf?.name ?? h.name,
      loading: !perf && !perf?.error,
    };
  });

  const sorted = [...enriched].sort((a, b) => {
    const av = a.ytdReturn ?? -Infinity;
    const bv = b.ytdReturn ?? -Infinity;
    return bv - av;
  });

  const maxWeight = Math.max(...holdings.map(h => h.weight ?? 0));

  let displayed;
  if (tab === 'top') displayed = sorted.slice(0, 5);
  else if (tab === 'bottom') displayed = sorted.reverse().slice(0, 5);
  else displayed = sorted;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Holdings</span>
        <span className="holdings-count">{holdings.length} positions</span>
      </div>

      <div className="tab-row">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      <div className="holdings-table">
        <div className="holdings-header-row">
          <span className="col-ticker">Ticker</span>
          <span className="col-name">Name</span>
          <span className="col-weight">Weight</span>
          <span className="col-day">Day</span>
          <span className="col-ytd">YTD</span>
          <span className="col-action"></span>
        </div>

        {displayed.map(h => {
          const ytdPos = (h.ytdReturn ?? 0) >= 0;
          const dayPos = (h.dayChangePct ?? 0) >= 0;
          const barWidth = maxWeight > 0 ? Math.round((h.weight / maxWeight) * 100) : 0;
          const isSelected = h.ticker === selectedTicker;

          return (
            <div
              key={h.ticker}
              className={`holding-row ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectHolding(h)}
            >
              <span className="col-ticker">
                <span className="holding-ticker">{h.ticker}</span>
              </span>
              <span className="col-name holding-name">{h.fullName || h.name}</span>
              <span className="col-weight">
                <div className="weight-wrap">
                  <div className="weight-bar-bg">
                    <div
                      className="weight-bar-fill"
                      style={{ width: `${barWidth}%`, background: ytdPos ? '#16a34a' : '#dc2626' }}
                    />
                  </div>
                  <span className="weight-label">{h.weight != null ? `${h.weight.toFixed(2)}%` : '—'}</span>
                </div>
              </span>
              <span className={`col-day perf-val ${dayPos ? 'pos' : 'neg'}`}>
                {h.dayChangePct != null ? fmtPct(h.dayChangePct) : <span className="loading-dash">—</span>}
              </span>
              <span className={`col-ytd perf-val ${ytdPos ? 'pos' : 'neg'}`}>
                {h.ytdReturn != null ? fmtPct(h.ytdReturn) : <span className="loading-dash">—</span>}
              </span>
              <span className="col-action">
                <ChevronRight size={14} className={`chevron ${isSelected ? 'active' : ''}`} />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
