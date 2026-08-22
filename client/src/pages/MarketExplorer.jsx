import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TopNav } from '../components/TopNav';
import { LiveMarketTicker } from '../components/LiveMarketTicker';
import { StockCandleChart } from '../components/StockCandleChart';
import { AddHoldingModal } from '../components/AddHoldingModal';
import { apiClient } from '../lib/apiClient';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Layers,
  Sparkles,
  BarChart2,
  Activity,
  PlusCircle,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Scale,
  Zap,
  Info,
  Calendar,
  Filter,
  Eye,
  Calculator,
} from 'lucide-react';
import { getIndianMarketStatus } from '../utils/marketHours';

const formatINR = (val) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const MarketExplorer = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [marketStatus, setMarketStatus] = useState(getIndianMarketStatus());
  const [isSimulatingHours, setIsSimulatingHours] = useState(false);

  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [timeframe, setTimeframe] = useState('1M');

  const [candles, setCandles] = useState([]);
  const [technicals, setTechnicals] = useState(null);
  const [loadingChart, setLoadingChart] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Periodically check Indian market operating hours
  useEffect(() => {
    const timer = setInterval(() => {
      setMarketStatus(getIndianMarketStatus());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const isLiveTradingActive = marketStatus.isOpen || isSimulatingHours;

  // Multi-stock compare selection
  const [compareSymbols, setCompareSymbols] = useState([]);
  const [compareMode, setCompareMode] = useState(false);

  // Fetch asset list
  const fetchAssets = useCallback(async () => {
    try {
      const res = await apiClient.get(`/market/assets?query=${encodeURIComponent(searchQuery)}&category=${categoryFilter}`);
      if (res?.assets) {
        setAssets(res.assets);
        if (!selectedAsset && res.assets.length > 0) {
          setSelectedAsset(res.assets[0]);
        }
      }
    } catch (e) {
      console.warn('Market assets load notice:', e.message);
    }
  }, [searchQuery, categoryFilter, selectedAsset]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  // Fetch historical candlestick series for active asset
  const fetchChartHistory = useCallback(async (symbol, tf) => {
    if (!symbol) return;
    try {
      setLoadingChart(true);
      const res = await apiClient.get(`/market/history/${symbol}?timeframe=${tf}`);
      if (res?.candles) {
        setCandles(res.candles);
        setTechnicals(res.technicalIndicators);
      }
    } catch (e) {
      console.error('Failed to load candlestick history:', e);
    } finally {
      setLoadingChart(false);
    }
  }, []);

  // Fetch historical candlestick series ONLY when active asset symbol or timeframe changes
  useEffect(() => {
    if (selectedAsset?.symbol) {
      fetchChartHistory(selectedAsset.symbol, timeframe);
    }
  }, [selectedAsset?.symbol, timeframe, fetchChartHistory]);

  // Live 2-second price tick: ONLY ticks during Indian Market Hours (09:15 AM - 03:30 PM IST Mon-Fri)
  useEffect(() => {
    if (!selectedAsset || !isLiveTradingActive) return;

    const interval = setInterval(() => {
      const tick = (Math.random() * 2 - 1) * 0.0012;

      setSelectedAsset((prev) => {
        if (!prev) return prev;
        const newPrice = Math.round(prev.price * (1 + tick) * 100) / 100;
        const newChange = Math.round((prev.change + tick * 20) * 100) / 100;

        return {
          ...prev,
          price: newPrice,
          change: newChange,
          lastTick: tick >= 0 ? 'up' : 'down',
        };
      });

      // Update strictly the last candle (today's current live session candle)
      setCandles((prevCandles) => {
        if (!prevCandles || prevCandles.length === 0) return prevCandles;
        const copy = [...prevCandles];
        const lastIdx = copy.length - 1;
        const last = copy[lastIdx];

        const updatedClose = Math.round(last.close * (1 + tick) * 100) / 100;
        const updatedHigh = Math.max(last.high, updatedClose);
        const updatedLow = Math.min(last.low, updatedClose);
        const isBullish = updatedClose >= last.open;
        const changePercent = Math.round(((updatedClose - last.open) / last.open) * 10000) / 100;

        copy[lastIdx] = {
          ...last,
          close: updatedClose,
          high: updatedHigh,
          low: updatedLow,
          isBullish,
          changePercent,
        };

        return copy;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedAsset?.symbol, isLiveTradingActive]);

  const handleSelectAsset = (asset) => {
    setSelectedAsset(asset);
  };

  const toggleCompare = (symbol, e) => {
    e.stopPropagation();
    setCompareSymbols((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol].slice(0, 4)
    );
  };

  const comparedAssets = assets.filter((a) => compareSymbols.includes(a.symbol));

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav />
      <LiveMarketTicker />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Indian Market Intelligence & Charts
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">Live NSE / BSE / MF NAV Feeds</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Stock & Mutual Fund Explorer
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {selectedAsset && (
              <button
                type="button"
                onClick={() => navigate('/simulator', { state: { asset: selectedAsset } })}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs shadow-md transition-all active:scale-[0.98]"
              >
                <Calculator className="w-4 h-4 text-emerald-400" />
                <span>Simulate 5Y Returns</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const nextMode = !compareMode;
                setCompareMode(nextMode);
                if (nextMode && compareSymbols.length < 2) {
                  // Auto-seed with selected asset and next asset if none selected
                  const defaultSymbols = [
                    selectedAsset?.symbol || 'RELIANCE',
                    assets.find((a) => a.symbol !== (selectedAsset?.symbol || 'RELIANCE'))?.symbol || 'TATAMOTORS',
                  ].filter(Boolean);
                  setCompareSymbols(defaultSymbols);
                }
                setTimeout(() => {
                  document.getElementById('compare-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                compareMode || compareSymbols.length > 0
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>
                {compareSymbols.length > 0
                  ? `Compare (${compareSymbols.length} Assets)`
                  : 'Compare Assets'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Add to My Holdings</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by stock name, ticker symbol (e.g. RELIANCE, TATAMOTORS, PPFCF)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-xs bg-slate-900/90 border border-slate-800 rounded-2xl text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 shadow-inner"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-2xl border border-slate-800 overflow-x-auto text-xs">
            {[
              { id: 'all', label: 'All Assets' },
              { id: 'stock', label: 'Stocks & Equities' },
              { id: 'mf', label: 'Mutual Funds' },
              { id: 'index', label: 'Indices' },
              { id: 'gold', label: 'Gold & SGB' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setCategoryFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl transition-all font-semibold whitespace-nowrap text-[11px] ${
                  categoryFilter === f.id
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Ticker Chips Horizontal Scroll */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {assets.map((a) => {
            const isSelected = selectedAsset?.symbol === a.symbol;
            const isChecked = compareSymbols.includes(a.symbol);
            const isUp = a.change >= 0;

            return (
              <div
                key={a.symbol}
                onClick={() => handleSelectAsset(a)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-slate-800 border-emerald-500/50 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => toggleCompare(a.symbol, e)}
                  className="rounded border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer w-3.5 h-3.5"
                  title="Select to compare"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-xs">{a.symbol}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{a.exchange}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 font-mono text-[11px]">
                    <span className="text-slate-300 font-semibold">
                      ₹{a.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className={`text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isUp ? '▲ +' : '▼ '}
                      {a.change}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Asset Overview & Candlestick Chart */}
        {selectedAsset && (
          <div className="space-y-6">
            {/* Asset Header Info Card */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                    {selectedAsset.category}
                  </span>
                  {selectedAsset.subCategory && (
                    <span className="text-xs text-slate-400 font-medium">
                      {selectedAsset.subCategory}
                    </span>
                  )}
                  <span className="text-slate-600">•</span>
                  <span className="text-xs text-slate-400 font-mono">{selectedAsset.exchange}</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {selectedAsset.name} ({selectedAsset.symbol})
                </h2>

                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  {selectedAsset.description}
                </p>
              </div>

              {/* Price & Primary Callout */}
              <div className="flex flex-col sm:items-end justify-center shrink-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight">
                    ₹{selectedAsset.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-xs font-bold font-mono px-2 py-0.5 rounded-lg ${
                      selectedAsset.change >= 0
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {selectedAsset.change >= 0 ? '▲ +' : '▼ '}
                    {selectedAsset.change.toFixed(2)}%
                  </span>
                </div>

                {/* Market Operating Hours Indicator */}
                <div className="flex items-center gap-2 mt-1.5">
                  {marketStatus.isOpen ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Live Trading (09:15–15:30 IST)
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      Market Closed (09:15–15:30 IST)
                    </span>
                  )}

                  {!marketStatus.isOpen && (
                    <button
                      type="button"
                      onClick={() => setIsSimulatingHours(!isSimulatingHours)}
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border transition-all ${
                        isSimulatingHours
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                      title="Test live price movement during off-hours"
                    >
                      {isSimulatingHours ? '⚡ Simulation Active' : 'Test Live Tick'}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400 mt-2 font-mono">
                  <span>Day H: <strong className="text-slate-200">₹{selectedAsset.dayHigh}</strong></span>
                  <span>•</span>
                  <span>Day L: <strong className="text-slate-200">₹{selectedAsset.dayLow}</strong></span>
                </div>
              </div>
            </div>

            {/* Interactive Candlestick Chart */}
            <StockCandleChart
              candles={candles}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              loading={loadingChart}
              assetName={selectedAsset.name}
              currentPrice={selectedAsset.price}
            />

            {/* Key Fundamentals & Statistics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="glass-panel p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block font-semibold">52-Week High</span>
                <p className="text-sm font-bold font-mono text-emerald-400 mt-1">₹{selectedAsset.week52High}</p>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block font-semibold">52-Week Low</span>
                <p className="text-sm font-bold font-mono text-rose-400 mt-1">₹{selectedAsset.week52Low}</p>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block font-semibold">Valuation / P/E</span>
                <p className="text-sm font-bold font-mono text-white mt-1">{selectedAsset.peRatio}</p>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block font-semibold">Market Cap / AUM</span>
                <p className="text-sm font-bold font-mono text-white mt-1">{selectedAsset.marketCap}</p>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block font-semibold">Risk Rating</span>
                <p className="text-sm font-bold text-amber-400 mt-1">{selectedAsset.riskLevel}</p>
              </div>

              <div className="glass-panel p-4 rounded-2xl border border-slate-800 text-xs">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block font-semibold">3-Year CAGR</span>
                <p className="text-sm font-bold font-mono text-emerald-400 mt-1">{selectedAsset.cagr3y}</p>
              </div>
            </div>

            {/* Candlestick Characteristics & Pattern Analysis */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/20 border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Candlestick Behavior Analysis: {selectedAsset.symbol}
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                    Over the selected <strong className="text-emerald-400">{timeframe}</strong> window, candles show strong buying wicks at support (₹{technicals?.supportPrice?.toFixed(2) || selectedAsset.dayLow}) indicating healthy demand absorption by institutional investors.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all shrink-0"
              >
                <span>+ Add to My Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Multi-Stock Side-by-Side Comparison Section */}
        {(compareMode || compareSymbols.length > 0) && (
          <div id="compare-section" className="glass-panel p-6 rounded-3xl border border-emerald-500/30 space-y-5 shadow-2xl relative scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Scale className="w-5 h-5 text-emerald-400" />
                    <span>Side-by-Side Asset Comparison</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {comparedAssets.length} Assets Selected
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Compare 3-Year CAGR, live valuation, daily momentum, P/E ratios, and risk ratings across Indian assets.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {compareSymbols.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCompareSymbols([])}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCompareMode(false);
                    setCompareSymbols([]);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Close Compare
                </button>
              </div>
            </div>

            {/* Quick Add Asset Pills */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Quick Add / Remove Assets (Max 5):
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {assets.map((a) => {
                  const isChecked = compareSymbols.includes(a.symbol);
                  return (
                    <button
                      key={a.symbol}
                      type="button"
                      onClick={() => {
                        setCompareSymbols((prev) =>
                          prev.includes(a.symbol)
                            ? prev.filter((s) => s !== a.symbol)
                            : [...prev, a.symbol].slice(0, 5)
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span>{isChecked ? '✓' : '+'}</span>
                      <span>{a.symbol}</span>
                      <span className={`text-[10px] ${isChecked ? 'text-slate-900' : 'text-slate-500'}`}>
                        ({a.cagr3y || '15%'})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comparison Table / Empty State */}
            {comparedAssets.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-slate-800/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Symbol / Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Current Price</th>
                      <th className="py-3 px-4 text-right">Day Return</th>
                      <th className="py-3 px-4 text-right text-emerald-400">3Y CAGR</th>
                      <th className="py-3 px-4 text-right">P/E Ratio</th>
                      <th className="py-3 px-4 text-center">Risk Level</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {comparedAssets.map((a) => (
                      <tr key={a.symbol} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-sans">
                          <div className="font-bold text-white text-xs flex items-center gap-1.5">
                            <span>{a.symbol}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                              {a.exchange}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{a.name}</div>
                        </td>
                        <td className="py-3.5 px-4 font-sans text-slate-300">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                            {a.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right text-white font-bold">
                          ₹{a.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className={`py-3.5 px-4 text-right font-bold ${a.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {a.change >= 0 ? '+' : ''}{a.change}%
                        </td>
                        <td className="py-3.5 px-4 text-right text-emerald-400 font-bold text-sm">
                          {a.cagr3y}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-300">{a.peRatio}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-sans font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            {a.riskLevel}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-sans">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => navigate('/simulator', { state: { asset: a } })}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold text-[11px] border border-emerald-500/30 transition-colors flex items-center gap-1"
                              title="Simulate 5-Year Return in Growth Engine"
                            >
                              <Calculator className="w-3 h-3" />
                              <span>Simulate 5Y</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCompareSymbols((prev) => prev.filter((s) => s !== a.symbol))}
                              className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Remove from comparison"
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-400 text-xs">
                <Scale className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                <p className="font-semibold text-slate-300">No assets selected for comparison</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Click any of the asset buttons above to start comparing them side by side.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add Holding Modal */}
      <AddHoldingModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          setIsAddModalOpen(false);
          navigate('/holdings');
        }}
        initialHolding={
          selectedAsset
            ? {
                name: selectedAsset.name,
                type: selectedAsset.category === 'Stock' ? 'stock' : selectedAsset.category === 'Mutual Fund' ? 'equity_mf' : 'gold',
                category: selectedAsset.subCategory || selectedAsset.category,
                currentValue: selectedAsset.price * 10,
                investedAmount: Math.round(selectedAsset.price * 9),
                units: 10,
                buyPrice: Math.round(selectedAsset.price * 0.9),
              }
            : null
        }
      />
    </div>
  );
};
