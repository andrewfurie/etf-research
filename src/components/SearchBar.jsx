// src/components/SearchBar.jsx
import { useState } from 'react';
import { Search } from 'lucide-react';

const POPULAR = ['SPY', 'QQQ', 'VTI', 'IWM', 'GLD', 'XLK', 'VNQ', 'ARKK', 'SCHD', 'AGG'];

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');

  const submit = (ticker) => {
    const t = (ticker || value).trim().toUpperCase();
    if (t) onSearch(t);
  };

  return (
    <div className="search-wrap">
      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Enter ETF ticker (e.g. SPY, QQQ, ARKK)…"
            value={value}
            onChange={e => setValue(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>
        <button className="btn-primary" onClick={() => submit()} disabled={loading || !value.trim()}>
          {loading ? 'Loading…' : 'Analyze'}
        </button>
      </div>
      <div className="chip-row">
        {POPULAR.map(t => (
          <button key={t} className="chip" onClick={() => { setValue(t); submit(t); }}>
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
