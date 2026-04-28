// src/components/PriceChart.jsx
import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { fmtPrice } from '../lib/utils';

const RANGES = ['1mo', '3mo', '6mo', '1y', '2y', '5y'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="ct-date">{label}</div>
      <div className="ct-price">{fmtPrice(payload[0].value)}</div>
    </div>
  );
};

export default function PriceChart({ data, ticker, onRangeChange, currentRange }) {
  if (!data?.points?.length) return null;

  const first = data.points[0]?.close;
  const last = data.points[data.points.length - 1]?.close;
  const isUp = last >= first;
  const color = isUp ? '#16a34a' : '#dc2626';
  const gradId = isUp ? 'gradUp' : 'gradDown';

  // Thin out labels for readability
  const labelEvery = Math.max(1, Math.floor(data.points.length / 6));
  const tickFormatter = (val, i) => {
    const idx = data.points.findIndex(p => p.date === val);
    if (idx % labelEvery !== 0) return '';
    const d = new Date(val);
    return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  };

  return (
    <div className="card chart-card">
      <div className="card-header">
        <span className="card-title">{ticker} Price</span>
        <div className="range-tabs">
          {RANGES.map(r => (
            <button
              key={r}
              className={`range-tab ${currentRange === r ? 'active' : ''}`}
              onClick={() => onRangeChange(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradUp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradDown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#dc2626" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tickFormatter={tickFormatter} tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fontSize: 11, fill: '#888' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `$${v.toFixed(0)}`}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="close" stroke={color} strokeWidth={2} fill={`url(#${gradId})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
