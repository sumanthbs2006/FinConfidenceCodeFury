import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { LiveMarketTicker } from '../components/LiveMarketTicker';
import { apiClient } from '../lib/apiClient';
import {
  TrendingUp,
  TrendingDown,
  Sparkles,
  Calculator,
  Calendar,
  Layers,
  Search,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  PieChart,
  ArrowRight,
  Info,
  Sliders,
  AlertTriangle,
  RotateCcw,
  Zap,
  BarChart3,
  Scale,
  Bot,
} from 'lucide-react';

const formatINR = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  const num = Math.round(val);
  const isNeg = num < 0;
  const absNum = Math.abs(num);
  let str = '';
  if (absNum >= 10000000) {
    str = `₹${(absNum / 10000000).toFixed(2)} Cr`;
  } else if (absNum >= 100000) {
    str = `₹${(absNum / 100000).toFixed(2)} Lakh`;
  } else {
    str = `₹${absNum.toLocaleString('en-IN')}`;
  }
  return isNeg ? `-${str}` : str;
};

const POPULAR_SYMBOLS = [
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', defaultCagr: 18, type: 'Stock' },
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', defaultCagr: 15, type: 'Stock' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', defaultCagr: 14, type: 'Stock' },
  { symbol: 'INFY', name: 'Infosys Ltd', defaultCagr: 13, type: 'Stock' },
  { symbol: 'PPFCF', name: 'Parag Parikh Flexi Cap Fund', defaultCagr: 17, type: 'Mutual Fund' },
  { symbol: 'QUANT_SC', name: 'Quant Small Cap Fund', defaultCagr: 22, type: 'Mutual Fund' },
  { symbol: 'NIFTY 50', name: 'NSE Nifty 50 Index', defaultCagr: 13, type: 'Index' },
  { symbol: 'GOLD_SGB', name: 'Sovereign Gold Bond', defaultCagr: 11, type: 'Commodity' },
];

export const StockProjectionSimulator = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Parse state passed via navigation (e.g. from MarketExplorer)
  const initialAsset = location.state?.asset;

  // Assets list for search
  const [availableAssets, setAvailableAssets] = useState([]);
  const [assetSearch, setAssetSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Simulation inputs
  const [selectedAsset, setSelectedAsset] = useState(
    initialAsset || {
      symbol: 'TATAMOTORS',
      name: 'Tata Motors Ltd',
      price: 1084.5,
      cagr3y: '42.6%',
      riskLevel: 'High',
      category: 'Stock',
    }
  );

  const [investmentType, setInvestmentType] = useState('lumpsum'); // 'lumpsum' | 'sip'
  const [amount, setAmount] = useState(50000);
  const [years, setYears] = useState(5);
  const [cagr, setCagr] = useState(16);

  // Simulation results
  const [simulation, setSimulation] = useState(null);
  const [loadingSim, setLoadingSim] = useState(false);

  // Gemini AI state
  const [aiInsight, setAiInsight] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'timeline' | 'ai'

  // Load available assets
  useEffect(() => {
    const loadAssets = async () => {
      try {
        const res = await apiClient.get('/market/assets');
        if (res?.assets) {
          setAvailableAssets(res.assets);
        }
      } catch (e) {
        console.warn('Failed to load market assets:', e.message);
      }
    };
    loadAssets();
  }, []);

  // When selectedAsset changes, auto-set default CAGR
  useEffect(() => {
    if (selectedAsset) {
      const parsedCagr = selectedAsset.cagr3y
        ? parseFloat(selectedAsset.cagr3y.replace('%', ''))
        : 15;
      // Cap initial CAGR slider value between 8 and 30 for realistic baseline
      setCagr(Math.min(30, Math.max(8, parsedCagr || 15)));
    }
  }, [selectedAsset?.symbol]);

  // Run simulation calculation
  const runSimulation = useCallback(async () => {
    if (!selectedAsset) return;
    setLoadingSim(true);
    try {
      const res = await apiClient.post('/market/simulate', {
        symbol: selectedAsset.symbol,
        assetName: selectedAsset.name,
        investmentType,
        amount,
        years,
        baseCagr: cagr,
        volatility: selectedAsset.riskLevel || 'Moderate',
        currentPrice: selectedAsset.price || 1000,
      });

      if (res?.simulation) {
        setSimulation(res.simulation);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setLoadingSim(false);
    }
  }, [selectedAsset, investmentType, amount, years, cagr]);

  useEffect(() => {
    runSimulation();
  }, [runSimulation]);

  // Trigger Gemini AI Scenario analysis
  const handleGenerateAiAnalysis = async () => {
    if (!simulation) return;
    setLoadingAi(true);
    try {
      const res = await apiClient.post('/market/simulate/ai-insight', {
        simulation,
      });
      if (res?.insight) {
        setAiInsight({
          text: res.insight,
          source: res.source,
          model: res.model,
          generatedAt: new Date(),
        });
        setActiveTab('ai');
      }
    } catch (err) {
      console.error('AI Scenario error:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  const filteredAssets = useMemo(() => {
    if (!assetSearch.trim()) return [];
    const q = assetSearch.toLowerCase().trim();
    return availableAssets.filter(
      (a) =>
        a.symbol.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        (a.category && a.category.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [availableAssets, assetSearch]);

  const handleSelectAssetItem = (asset) => {
    setSelectedAsset(asset);
    setAssetSearch('');
    setIsSearching(false);
    setAiInsight(null); // Reset cached AI review for new stock
  };

  // Helper for bold rendering in AI response
  const renderFormattedAiText = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return (
      <div className="space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('### ')) {
            return (
              <h4 key={idx} className="text-sm sm:text-base font-bold text-white mt-4 mb-1.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{trimmed.replace('### ', '')}</span>
              </h4>
            );
          }
          if (trimmed.startsWith('---')) {
            return <hr key={idx} className="border-slate-800 my-3" />;
          }
          if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
            const clean = trimmed.replace(/^[\*\-•]\s*/, '');
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span>{renderBoldSpans(clean)}</span>
              </div>
            );
          }
          if (trimmed.match(/^\d+\.\s/)) {
            const num = trimmed.match(/^\d+/)[0];
            const clean = trimmed.replace(/^\d+\.\s*/, '');
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="font-bold text-emerald-400 shrink-0">{num}.</span>
                <span>{renderBoldSpans(clean)}</span>
              </div>
            );
          }
          if (trimmed === '') {
            return <div key={idx} className="h-1.5" />;
          }
          return <p key={idx}>{renderBoldSpans(trimmed)}</p>;
        })}
      </div>
    );
  };

  const renderBoldSpans = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  // Trajectory Chart Max calculation
  const chartMax = useMemo(() => {
    if (!simulation?.timeline) return 100000;
    const maxBull = Math.max(...simulation.timeline.map((p) => p.bullValue));
    const maxBase = Math.max(...simulation.timeline.map((p) => p.baseValue));
    const maxInv = Math.max(...simulation.timeline.map((p) => p.invested));
    return Math.max(maxBull, maxBase, maxInv, 1000) * 1.1;
  }, [simulation]);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav />
      <LiveMarketTicker />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5" />
                <span>Stock Appreciation & Depreciation Simulator</span>
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">Multi-Horizon What-If Modeling</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Investment Growth & Risk Horizon Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Simulate what happens if you invest ₹{amount.toLocaleString('en-IN')} today in {selectedAsset?.name} across 1Y, 5Y, and 10Y horizons under Bull, Base, and Downside Depreciation stress-test scenarios.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateAiAnalysis}
              disabled={loadingAi || !simulation}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${loadingAi ? 'animate-spin' : ''}`} />
              <span>{loadingAi ? 'Analyzing Horizon with Gemini...' : 'Ask Gemini: 5-Year Forecast'}</span>
            </button>
          </div>
        </div>

        {/* Quick Popular Assets Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider shrink-0 mr-1">
            Quick Select:
          </span>
          {POPULAR_SYMBOLS.map((item) => {
            const isSelected = selectedAsset?.symbol === item.symbol;
            return (
              <button
                key={item.symbol}
                onClick={() => {
                  const match = availableAssets.find((a) => a.symbol === item.symbol);
                  if (match) {
                    handleSelectAssetItem(match);
                  } else {
                    handleSelectAssetItem({
                      symbol: item.symbol,
                      name: item.name,
                      cagr3y: `${item.defaultCagr}%`,
                      price: 1000,
                      riskLevel: 'Moderate',
                    });
                  }
                }}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all shrink-0 border flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-sm'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <span>{item.symbol}</span>
                <span className="text-[10px] text-slate-500">({item.defaultCagr}%)</span>
              </button>
            );
          })}
        </div>

        {/* Main Grid: Left Control Panel, Right Dynamic Results */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: Simulation Input Controls (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 relative space-y-5 shadow-xl">
              {/* Asset Search & Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  1. Choose Stock, Mutual Fund, or Index
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search any NSE/BSE stock (e.g. TATAMOTORS, RELIANCE, PPFCF)..."
                    value={assetSearch}
                    onChange={(e) => {
                      setAssetSearch(e.target.value);
                      setIsSearching(true);
                    }}
                    onFocus={() => setIsSearching(true)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                  {isSearching && filteredAssets.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-30 max-h-56 overflow-y-auto divide-y divide-slate-800/60">
                      {filteredAssets.map((asset) => (
                        <div
                          key={asset.symbol}
                          onClick={() => handleSelectAssetItem(asset)}
                          className="p-2.5 hover:bg-slate-800/80 cursor-pointer flex items-center justify-between text-xs transition-colors"
                        >
                          <div>
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span>{asset.symbol}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-normal">
                                {asset.category || 'Asset'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate max-w-[220px]">{asset.name}</p>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-emerald-400 font-bold">₹{asset.price}</div>
                            <div className="text-[10px] text-slate-400">3Y CAGR: {asset.cagr3y || '15%'}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Selected Asset Tag */}
                <div className="mt-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
                      {selectedAsset?.symbol?.slice(0, 3)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{selectedAsset?.name}</h4>
                      <p className="text-[10px] text-slate-400">
                        {selectedAsset?.symbol} • {selectedAsset?.category || 'Equity'} • Current Price: ₹{selectedAsset?.price || 1000}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                      {selectedAsset?.cagr3y || '15% CAGR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Investment Mode Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  2. Investment Type
                </label>
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setInvestmentType('lumpsum')}
                    className={`py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                      investmentType === 'lumpsum'
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Lump Sum (One-Time)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvestmentType('sip')}
                    className={`py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                      investmentType === 'sip'
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Monthly SIP</span>
                  </button>
                </div>
              </div>

              {/* Investment Amount Input & Slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    3. {investmentType === 'sip' ? 'Monthly SIP Amount' : 'Initial Investment Amount'}
                  </label>
                  <span className="text-sm font-extrabold text-emerald-400 font-mono">
                    ₹{Number(amount).toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="1000000"
                  step="1000"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
                />
                <div className="flex items-center gap-1.5 mt-2 overflow-x-auto text-[11px]">
                  {[10000, 25000, 50000, 100000, 500000].map((val) => (
                    <button
                      key={val}
                      onClick={() => setAmount(val)}
                      className={`px-2.5 py-1 rounded-lg border transition-all ${
                        amount === val
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      ₹{(val / 1000).toFixed(0)}k
                    </button>
                  ))}
                </div>
              </div>

              {/* Investment Horizon Slider (Years) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    4. Investment Horizon (Duration)
                  </label>
                  <span className="text-sm font-extrabold text-white font-mono flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{years} Years</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
                />
                <div className="flex items-center justify-between mt-2 text-[11px]">
                  {[1, 3, 5, 10, 15, 20].map((yr) => (
                    <button
                      key={yr}
                      onClick={() => setYears(yr)}
                      className={`px-2.5 py-1 rounded-lg border transition-all ${
                        years === yr
                          ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {yr}Y
                    </button>
                  ))}
                </div>
              </div>

              {/* Expected Growth Rate (CAGR %) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    5. Expected Annual Growth (CAGR)
                  </label>
                  <span className="text-sm font-extrabold text-emerald-400 font-mono">
                    {cagr}% / yr
                  </span>
                </div>
                <input
                  type="range"
                  min="-10"
                  max="45"
                  step="0.5"
                  value={cagr}
                  onChange={(e) => setCagr(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Benchmark: 3Y Historical for {selectedAsset?.symbol} is ~{selectedAsset?.cagr3y || '15%'}. Slide to test custom appreciation or depreciation rates.
                </p>
              </div>
            </div>

            {/* Quick Macro Insight Note */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2 text-slate-300 font-bold">
                <Info className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Indian Wealth Realities</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                • <strong>Inflation Factor:</strong> Indian CPI inflation averages ~6.0% annually. Our model calculates both nominal and real purchasing power.
              </p>
              <p className="text-[11px] leading-relaxed">
                • <strong>Equity LTCG Tax:</strong> Long-term capital gains above ₹1.25 Lakhs per financial year are taxed at 12.5%.
              </p>
            </div>
          </div>

          {/* RIGHT: Scenario Projections, Trajectory Chart & AI Insight (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* View Tabs */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                    activeTab === 'overview'
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white bg-slate-900'
                  }`}
                >
                  Scenario Overview
                </button>
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                    activeTab === 'timeline'
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white bg-slate-900'
                  }`}
                >
                  Year-by-Year Timeline
                </button>
                {aiInsight && (
                  <button
                    onClick={() => setActiveTab('ai')}
                    className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                      activeTab === 'ai'
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Gemini AI Review</span>
                  </button>
                )}
              </div>

              <span className="text-xs text-slate-500 font-mono">
                Total Invested: <strong className="text-white">₹{simulation?.totalInvested?.toLocaleString('en-IN') || 0}</strong>
              </span>
            </div>

            {/* TAB 1: OVERVIEW & SCENARIO CARDS */}
            {activeTab === 'overview' && simulation && (
              <div className="space-y-6">
                {/* 3 Main Scenario Cards: Bull, Base, Bear */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* 1. Base Expected Scenario */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/30 relative overflow-hidden shadow-xl">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-bold text-emerald-400 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Base Expected ({simulation.baseCagr}%)</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                        {simulation.scenarios.base.multiplier}x
                      </span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-white font-mono">
                      {formatINR(simulation.scenarios.base.corpus)}
                    </div>
                    <div className="text-xs text-emerald-400 font-semibold mt-1">
                      +{formatINR(simulation.scenarios.base.gain)} ({simulation.scenarios.base.roi}%)
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Real (Inflation-Adj):</span>
                      <strong className="text-slate-300">{formatINR(simulation.scenarios.real.corpus)}</strong>
                    </div>
                  </div>

                  {/* 2. Bull Scenario */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-teal-500/30 relative overflow-hidden shadow-xl">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-bold text-teal-300 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Bull Run ({simulation.bullCagr}%)</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 font-bold">
                        {simulation.scenarios.bull.multiplier}x
                      </span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-teal-200 font-mono">
                      {formatINR(simulation.scenarios.bull.corpus)}
                    </div>
                    <div className="text-xs text-teal-400 font-semibold mt-1">
                      +{formatINR(simulation.scenarios.bull.gain)} ({simulation.scenarios.bull.roi}%)
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Optimistic Alpha:</span>
                      <strong className="text-teal-300">Outperformance</strong>
                    </div>
                  </div>

                  {/* 3. Bear Scenario (Depreciation & Stress Test) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-rose-500/30 relative overflow-hidden shadow-xl">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-bold text-rose-400 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Bear / Stress ({simulation.bearCagr}%)</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 font-bold">
                        {simulation.scenarios.bear.multiplier}x
                      </span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-rose-200 font-mono">
                      {formatINR(simulation.scenarios.bear.corpus)}
                    </div>
                    <div className={`text-xs font-semibold mt-1 ${simulation.scenarios.bear.isDepreciation ? 'text-rose-400' : 'text-slate-400'}`}>
                      {simulation.scenarios.bear.gain >= 0 ? '+' : ''}{formatINR(simulation.scenarios.bear.gain)} ({simulation.scenarios.bear.roi}%)
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Capital Floor:</span>
                      <strong className="text-rose-300">
                        {simulation.scenarios.bear.isDepreciation ? 'Capital Erosion' : 'Downside Floor'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Trajectory Growth Graph */}
                <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-emerald-400" />
                        <span>{years}-Year Asset Trajectory Projection</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Comparing Invested Principal vs Base Growth, Bull Peak, and Bear Downside floor
                      </p>
                    </div>
                    {/* Legend */}
                    <div className="flex items-center gap-3 text-[10px]">
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                        <span className="text-slate-400">Invested</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <span className="text-emerald-300 font-bold">Base Case</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                        <span className="text-teal-300">Bull Case</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                        <span className="text-rose-300">Bear Floor</span>
                      </div>
                    </div>
                  </div>

                  {/* SVG Multi-Line Chart */}
                  <div className="h-64 w-full relative pt-4">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="baseArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid lines */}
                      {[0, 50, 100, 150, 200].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="500"
                          y2={y}
                          stroke="#1e293b"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                      ))}

                      {/* Area Fill for Base Case */}
                      {simulation.timeline.length > 1 && (
                        <polygon
                          points={`0,200 ${simulation.timeline
                            .map((p, i) => {
                              const x = (i / (simulation.timeline.length - 1)) * 500;
                              const y = 200 - (p.baseValue / chartMax) * 190;
                              return `${x},${y}`;
                            })
                            .join(' ')} 500,200`}
                          fill="url(#baseArea)"
                        />
                      )}

                      {/* Invested Capital Line (Grey) */}
                      {simulation.timeline.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#64748b"
                          strokeWidth="2"
                          strokeDasharray="5 3"
                          points={simulation.timeline
                            .map((p, i) => {
                              const x = (i / (simulation.timeline.length - 1)) * 500;
                              const y = 200 - (p.invested / chartMax) * 190;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                      )}

                      {/* Bear Case Line (Rose) */}
                      {simulation.timeline.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth="2"
                          points={simulation.timeline
                            .map((p, i) => {
                              const x = (i / (simulation.timeline.length - 1)) * 500;
                              const y = Math.max(10, 200 - (p.bearValue / chartMax) * 190);
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                      )}

                      {/* Bull Case Line (Teal) */}
                      {simulation.timeline.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#2dd4bf"
                          strokeWidth="2"
                          points={simulation.timeline
                            .map((p, i) => {
                              const x = (i / (simulation.timeline.length - 1)) * 500;
                              const y = 200 - (p.bullValue / chartMax) * 190;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                      )}

                      {/* Base Case Line (Emerald Bold) */}
                      {simulation.timeline.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="3"
                          points={simulation.timeline
                            .map((p, i) => {
                              const x = (i / (simulation.timeline.length - 1)) * 500;
                              const y = 200 - (p.baseValue / chartMax) * 190;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                      )}

                      {/* Data Dots on Final Point */}
                      {simulation.timeline.length > 1 && (
                        <>
                          <circle
                            cx="500"
                            cy={200 - (simulation.scenarios.bull.corpus / chartMax) * 190}
                            r="4"
                            fill="#2dd4bf"
                          />
                          <circle
                            cx="500"
                            cy={200 - (simulation.scenarios.base.corpus / chartMax) * 190}
                            r="5"
                            fill="#10b981"
                          />
                          <circle
                            cx="500"
                            cy={Math.max(10, 200 - (simulation.scenarios.bear.corpus / chartMax) * 190)}
                            r="4"
                            fill="#f43f5e"
                          />
                        </>
                      )}
                    </svg>
                  </div>

                  {/* Year X-Axis Labels */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono px-1">
                    {simulation.timeline.map((p, i) => {
                      if (years > 6 && i % Math.ceil(years / 5) !== 0 && i !== years) return null;
                      return <span key={i}>{p.label}</span>;
                    })}
                  </div>
                </div>

                {/* Tax & Post-Tax Summary Box */}
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Estimated Indian LTCG Tax Impact</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Based on 12.5% tax on long-term capital gains exceeding ₹1.25 Lakh threshold per year
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-300">
                      Est. Tax: <span className="text-rose-400">{formatINR(simulation.scenarios.taxation.estimatedLtcgTax)}</span>
                    </div>
                    <div className="font-mono text-emerald-400 font-bold text-sm">
                      Post-Tax Corpus: {formatINR(simulation.scenarios.taxation.postTaxCorpus)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: YEAR-BY-YEAR TIMELINE TABLE */}
            {activeTab === 'timeline' && simulation && (
              <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Year-by-Year Milestone Breakdown</h3>
                  <p className="text-[11px] text-slate-400">
                    Detailed progression of your capital under Base, Bull, Bear, and Inflation-Adjusted scenarios.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs divide-y divide-slate-800">
                    <thead>
                      <tr className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                        <th className="py-2.5 px-3">Timeline</th>
                        <th className="py-2.5 px-3">Invested</th>
                        <th className="py-2.5 px-3 text-emerald-400">Base Value</th>
                        <th className="py-2.5 px-3 text-teal-400">Bull Peak</th>
                        <th className="py-2.5 px-3 text-rose-400">Bear Floor</th>
                        <th className="py-2.5 px-3 text-slate-300">Real (Purchasing Power)</th>
                        <th className="py-2.5 px-3 text-right">Base ROI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                      {simulation.timeline.map((point) => (
                        <tr key={point.year} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-2.5 px-3 font-sans font-bold text-white">{point.label}</td>
                          <td className="py-2.5 px-3 text-slate-400">{formatINR(point.invested)}</td>
                          <td className="py-2.5 px-3 text-emerald-300 font-bold">{formatINR(point.baseValue)}</td>
                          <td className="py-2.5 px-3 text-teal-300">{formatINR(point.bullValue)}</td>
                          <td className="py-2.5 px-3 text-rose-300">{formatINR(point.bearValue)}</td>
                          <td className="py-2.5 px-3 text-slate-300">{formatINR(point.realValue)}</td>
                          <td className="py-2.5 px-3 text-right text-emerald-400 font-bold">
                            {point.baseRoi >= 0 ? '+' : ''}{point.baseRoi}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: GEMINI AI SCENARIO ADVISORY */}
            {(activeTab === 'ai' || aiInsight) && (
              <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-emerald-500/30 space-y-4 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">Google Gemini AI Investment Review</h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          {aiInsight?.model || 'Gemini 3.5 Flash'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Personalized "What-If" evaluation for {selectedAsset?.name} ({years} Years Horizon)
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateAiAnalysis}
                    disabled={loadingAi}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                    title="Regenerate review"
                  >
                    <RotateCcw className={`w-4 h-4 ${loadingAi ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {loadingAi ? (
                  <div className="py-12 text-center space-y-3">
                    <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin mx-auto" />
                    <p className="text-xs text-slate-300 animate-pulse">
                      Synthesizing 5-year macro thesis, LTCG tax impact, and downside risk metrics...
                    </p>
                  </div>
                ) : aiInsight ? (
                  <div className="bg-slate-950/60 p-4 sm:p-5 rounded-xl border border-slate-800/80">
                    {renderFormattedAiText(aiInsight.text)}
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-sans">
                      <span>Source: <strong className="text-emerald-400">{aiInsight.source}</strong></span>
                      <span className="font-mono">Generated: {new Date(aiInsight.generatedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-slate-500">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 text-emerald-400/40" />
                    <p className="text-xs text-slate-400">Click "Ask Gemini: 5-Year Forecast" above to generate a comprehensive AI evaluation.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
