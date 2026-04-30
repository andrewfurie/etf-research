// src/App.jsx
import { useState, useCallback } from 'react';
import { AlertCircle } from 'lucide-react';
import SearchBar from './components/SearchBar';
import ETFHeader from './components/ETFHeader';
import PriceChart from './components/PriceChart';
import HoldingsTable from './components/HoldingsTable';
import StockDetail from './components/StockDetail';
import { fetchETFSummary, fetchETFChart, fetchHoldingPerf } from './lib/api';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [summary, setSummary] = useState(null);
  const [chart, setChart] = useState(null);
  const [chartRange, setChartRange] = useState('1y');
  const [perfData, setPerfData] = useState({});

  const [selectedHolding, setSelectedHolding] = useState(null);

  const loadETF = useCallback(async (ticker) => {
    setLoading(true);
    setError(null);
    setSummary(null);
    setChart(null);
    setPerfData({});
    setSelectedHolding(null);

    try {
      const [sumData, chartData] = await Promise.all([
        fetchETFSummary(ticker),
        fetchETFChart(ticker, '1y'),
      ]);

      setSummary(sumData);
      setChart(chartData);
      setChartRange('1y');
      setLoading(false);

      // Load holding performance in background
      const tickers = (sumData.topHoldings ?? []).map(h => h.ticker).filter(Boolean);
      if (tickers.length > 0) {
        const chunks = [];
        for (let i = 0; i < tickers.length; i += 10) chunks.push(tickers.slice(i, i + 10));
        for (const chunk of chunks) {
          fetchHoldingPerf(chunk)
            .then(data => setPerfData(prev => ({ ...prev, ...data })))
            .catch(console.error);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load ETF data');
      setLoading(false);
    }
  }, []);

  const handleRangeChange = useCallback(async (range) => {
    if (!summary) return;
    setChartRange(range);
    try {
      const data = await fetchETFChart(summary.ticker, range);
      setChart(data);
    } catch (err) {
      console.error('Chart range change failed:', err);
    }
  }, [summary]);

  // When a holding is clicked, enrich it with perf data before passing down
  const handleSelectHolding = useCallback((holding) => {
    const perf = perfData[holding.ticker] ?? {};
    setSelectedHolding({
      ...holding,
      fullName:     perf.name     ?? holding.name,
      currentPrice: perf.currentPrice ?? holding.currentPrice,
      dayChangePct: perf.dayChangePct ?? holding.dayChangePct,
      ytdReturn:    perf.ytdReturn    ?? holding.ytdReturn,
      ytdContrib:   holding.ytdContrib,
    });
  }, [perfData]);

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="brand-icon">◈</span>
            <span className="brand-name">Inside ETF</span>
          </div>
          <span className="brand-sub">Holdings · Performance · News</span>
        </div>
      </header>

      <main className="app-main">
        <SearchBar onSearch={loadETF} loading={loading} />

        {loading && (
          <div className="loading-state">
            <div className="spinner large" />
            <p>Fetching ETF data…</p>
          </div>
        )}

        {error && (
          <div className="error-state">
            <AlertCircle size={20} />
            <p><strong>Error:</strong> {error}</p>
            <p className="error-hint">Check the ticker symbol and try again.</p>
          </div>
        )}

        {summary && !loading && (
          <div className="dashboard">
            <ETFHeader summary={summary} chart={chart} />

            <PriceChart
              data={chart}
              ticker={summary.ticker}
              onRangeChange={handleRangeChange}
              currentRange={chartRange}
            />

            {/* Holdings table — always full width, never moves */}
            <HoldingsTable
              holdings={summary.topHoldings ?? []}
              perfData={perfData}
              onSelectHolding={handleSelectHolding}
              selectedTicker={selectedHolding?.ticker}
            />

            {/* Stock detail panel — appears below holdings when a row is clicked */}
            {selectedHolding && (
              <StockDetail
                holding={selectedHolding}
                onClose={() => setSelectedHolding(null)}
              />
            )}
          </div>
        )}

        {!summary && !loading && !error && (
          <div className="empty-state">
            <div className="empty-icon">◈</div>
            <h2>Inside ETF</h2>
            <p>Search any ETF ticker to see holdings analysis, price performance, and news for each position.</p>
            <p className="empty-hint">Try SPY, QQQ, VTI, ARKK, or any ETF on major US exchanges.</p>
          </div>
        )}
      </main>

      <footer className="app-footer">
        For informational purposes only · Not financial advice
      </footer>
    </div>
  );
}