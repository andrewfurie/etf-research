// src/components/HoldingsTable.jsx
import { useState } from 'react';
import { TrendingUp, TrendingDown, List, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react';
import { fmtPct } from '../lib/utils';

const TABS = [
  { id: 'top',    label: 'Top Performers', icon: TrendingUp },
  { id: 'bottom', label: 'Laggards',       icon: TrendingDown },
  { id: 'all',    label: 'All Holdings',   icon: List },
];

// Column definitions — key matches field on enriched holding object
const COLUMNS = [
  { key: 'ticker',      label: 'Ticker',        sortable: true,  align: 'left'  },
  { key: 'fullName',    label: 'Name',           sortable: false, align: 'left'  },
  { key: 'weight',      label: 'Weight',         sortable: true,  align: 'right' },
  { key: 'dayChangePct',label: 'Day %',          sortable: true,  align: 'right' },
  { key: 'dayContrib',  label: 'Day Contrib',    sortable: true,  align: 'right', tooltip: 'Weight × Day % — how much this holding moved the ETF today' },
  { key: 'ytdReturn',   label: 'YTD %',          sortable: true,  align: 'right' },
  { key: 'ytdContrib',  label: 'YTD Contrib',    sortable: true,  align: 'right', tooltip: 'Weight × YTD % — this holding\'s contribution to ETF\'s YTD return' },
];

function SortIcon({ colKey, sortKey, sortDir }) {
  if (colKey !== sortKey) return <ChevronUp size={11} style={{ opacity: 0.2 }} />;
  return sortDir === 'desc'
    ? <ChevronDown size={11} style={{ color: 'var(--blue)' }} />
    : <ChevronUp   size={11} style={{ color: 'var(--blue)' }} />;
}

function fmtContrib(val) {
  if (val == null) return '—';
  const sign = val >= 0 ? '+' : '';
  return `${sign}${val.toFixed(4)}%`;
}

export default function HoldingsTable({ holdings, perfData, onSelectHolding, selectedTicker }) {
  const [tab, setTab]         = useState('top');
  const [sortKey, setSortKey] = useState('ytdReturn');
  const [sortDir, setSortDir] = useState('desc');

  // Merge weight + perf, compute contribution columns
  const enriched = holdings.map(h => {
    const perf   = perfData?.[h.ticker];
    const weight = h.weight ?? null;                        // already 0–1 or percent? keep as-is
    const wPct   = weight != null ? weight * 100 : null;   // display weight as percent

    const dayChangePct = perf?.dayChangePct ?? null;
    const ytdReturn    = perf?.ytdReturn    ?? null;

    // Contribution = (weight as fraction) × return_percent
    // weight from Yahoo topHoldings is already a fraction (e.g. 0.062 = 6.2%)
    const dayContrib = (weight != null && dayChangePct != null)
      ? parseFloat((weight * dayChangePct).toFixed(4))
      : null;
    const ytdContrib = (weight != null && ytdReturn != null)
      ? parseFloat((weight * ytdReturn).toFixed(4))
      : null;

    return {
      ...h,
      weight:       wPct,
      dayChangePct,
      ytdReturn,
      oneYearReturn: perf?.oneYearReturn ?? null,
      currentPrice:  perf?.currentPrice  ?? null,
      fullName:      perf?.name ?? h.name,
      dayContrib,
      ytdContrib,
    };
  });

  // Apply tab pre-filter (top/bottom by ytdReturn), then user sort
  const tabSorted = [...enriched].sort((a, b) => {
    const av = a.ytdReturn ?? -Infinity;
    const bv = b.ytdReturn ?? -Infinity;
    return bv - av;
  });

  let pool;
  if (tab === 'top')    pool = tabSorted.slice(0, 5);
  else if (tab === 'bottom') pool = [...tabSorted].reverse().slice(0, 5);
  else pool = tabSorted;

  // Secondary sort by selected column
  const displayed = [...pool].sort((a, b) => {
    const av = a[sortKey] ?? (sortDir === 'desc' ? -Infinity : Infinity);
    const bv = b[sortKey] ?? (sortDir === 'desc' ? -Infinity : Infinity);
    if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    return sortDir === 'asc' ? av - bv : bv - av;
  });

  const maxWeight = Math.max(...enriched.map(h => h.weight ?? 0));

  function handleSort(key) {
    if (!COLUMNS.find(c => c.key === key)?.sortable) return;
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  function renderCell(h, col) {
    const pos = (val) => val >= 0 ? 'pos' : 'neg';

    switch (col.key) {
      case 'ticker':
        return <span className="holding-ticker">{h.ticker}</span>;

      case 'fullName':
        return <span className="holding-name">{h.fullName || h.name}</span>;

      case 'weight': {
        const barWidth = maxWeight > 0 ? Math.round((h.weight / maxWeight) * 100) : 0;
        const barColor = (h.ytdReturn ?? 0) >= 0 ? '#16a34a' : '#dc2626';
        return (
          <div className="weight-wrap">
            <div className="weight-bar-bg">
              <div className="weight-bar-fill" style={{ width: `${barWidth}%`, background: barColor }} />
            </div>
            <span className="weight-label">{h.weight != null ? `${h.weight.toFixed(2)}%` : '—'}</span>
          </div>
        );
      }

      case 'dayChangePct':
        return h.dayChangePct != null
          ? <span className={`perf-val ${pos(h.dayChangePct)}`}>{fmtPct(h.dayChangePct)}</span>
          : <span className="loading-dash">—</span>;

      case 'dayContrib':
        return h.dayContrib != null
          ? <span className={`perf-val contrib ${pos(h.dayContrib)}`}>{fmtContrib(h.dayContrib)}</span>
          : <span className="loading-dash">—</span>;

      case 'ytdReturn':
        return h.ytdReturn != null
          ? <span className={`perf-val ${pos(h.ytdReturn)}`}>{fmtPct(h.ytdReturn)}</span>
          : <span className="loading-dash">—</span>;

      case 'ytdContrib':
        return h.ytdContrib != null
          ? <span className={`perf-val contrib ${pos(h.ytdContrib)}`}>{fmtContrib(h.ytdContrib)}</span>
          : <span className="loading-dash">—</span>;

      default:
        return null;
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Holdings</span>
        <span className="holdings-count">{holdings.length} positions</span>
      </div>

      <div className="tab-row">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            <Icon size={13} />{label}
          </button>
        ))}
      </div>

      <div className="holdings-table">
        {/* Header row */}
        <div className="holdings-header-row">
          {COLUMNS.map(col => (
            <span
              key={col.key}
              className={`hcol hcol-${col.key} ${col.sortable ? 'sortable' : ''} ${col.align === 'right' ? 'right' : ''}`}
              onClick={() => handleSort(col.key)}
              title={col.tooltip ?? ''}
            >
              {col.label}
              {col.sortable && <SortIcon colKey={col.key} sortKey={sortKey} sortDir={sortDir} />}
            </span>
          ))}
          <span className="hcol hcol-action" />
        </div>

        {/* Data rows */}
        {displayed.map(h => {
          const isSelected = h.ticker === selectedTicker;
          return (
            <div
              key={h.ticker}
              className={`holding-row ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectHolding(h)}
            >
              {COLUMNS.map(col => (
                <span
                  key={col.key}
                  className={`hcol hcol-${col.key} ${col.align === 'right' ? 'right' : ''}`}
                >
                  {renderCell(h, col)}
                </span>
              ))}
              <span className="hcol hcol-action">
                <ChevronRight size={14} className={`chevron ${isSelected ? 'active' : ''}`} />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}