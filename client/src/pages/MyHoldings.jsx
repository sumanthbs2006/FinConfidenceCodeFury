import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { apiClient } from '../lib/apiClient';
import { AddHoldingModal } from '../components/AddHoldingModal';
import { LiveMarketTicker } from '../components/LiveMarketTicker';
import {
  Layers,
  PlusCircle,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  Wallet,
  Building,
  PieChart,
  Landmark,
  Coins,
  Trash2,
  Edit2,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Calculator,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const TYPE_FILTERS = [
  { id: 'all', label: 'All Holdings', icon: Layers },
  { id: 'stock', label: 'Stocks & Equities', icon: TrendingUp },
  { id: 'equity_mf', label: 'Mutual Funds', icon: PieChart },
  { id: 'debt_mf', label: 'Fixed Deposits & Debt', icon: Landmark },
  { id: 'gold', label: 'Gold & SGBs', icon: Coins },
];

export const MyHoldings = () => {
  const navigate = useNavigate();
  const [holdings, setHoldings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedHoldingForBuyMore, setSelectedHoldingForBuyMore] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchHoldings = useCallback(async () => {
    try {
      setLoading(true);
      const [holdingsRes, summaryRes] = await Promise.all([
        apiClient.get('/portfolio/holdings'),
        apiClient.get('/portfolio/summary'),
      ]);

      if (holdingsRes?.success) setHoldings(holdingsRes.holdings);
      if (summaryRes?.success) setSummary(summaryRes.summary);
    } catch (err) {
      console.error('Failed to fetch holdings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHoldings();
  }, [fetchHoldings]);

  const handleDeleteHolding = async (holdingId) => {
    if (!window.confirm('Are you sure you want to remove this holding from your portfolio?')) {
      return;
    }
    try {
      setDeletingId(holdingId);
      await apiClient.delete(`/portfolio/holdings/${holdingId}`);
      await fetchHoldings();
    } catch (err) {
      console.error('Failed to delete holding:', err);
      alert('Failed to delete holding.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenBuyMore = (holding = null) => {
    setSelectedHoldingForBuyMore(holding);
    setIsAddModalOpen(true);
  };

  // Filter & search logic
  const filteredHoldings = holdings.filter((h) => {
    const matchesFilter =
      activeFilter === 'all' ||
      h.type === activeFilter ||
      (activeFilter === 'debt_mf' && (h.type === 'debt_mf' || h.type === 'debt'));

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (h.name && h.name.toLowerCase().includes(query)) ||
      (h.assetName && h.assetName.toLowerCase().includes(query)) ||
      (h.ticker && h.ticker.toLowerCase().includes(query)) ||
      (h.category && h.category.toLowerCase().includes(query));

    return matchesFilter && matchesSearch;
  });

  const getAssetBadge = (type) => {
    switch (type) {
      case 'stock':
        return { label: 'Direct Stock', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
      case 'equity_mf':
        return { label: 'Equity Mutual Fund', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
      case 'debt_mf':
      case 'debt':
        return { label: 'Fixed Deposit / Debt', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
      case 'gold':
        return { label: 'Gold / SGB', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      default:
        return { label: 'Asset', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' };
    }
  };

  const handleMarketTick = useCallback((liveQuotes) => {
    if (!liveQuotes || !Array.isArray(liveQuotes) || liveQuotes.length === 0) return;

    setHoldings((prevHoldings) => {
      if (!prevHoldings || prevHoldings.length === 0) return prevHoldings;

      return prevHoldings.map((h) => {
        const nameLower = (h.name || '').toLowerCase();
        const tickerLower = (h.ticker || '').toLowerCase();

        // Match quote from live ticker
        const matched = liveQuotes.find((q) => {
          const s = q.symbol.toLowerCase();
          const qn = (q.name || '').toLowerCase();
          return nameLower.includes(s) || s.includes(nameLower) || tickerLower.includes(s) || nameLower.includes(qn);
        });

        let multiplier = 1;
        let direction = null;

        if (matched && matched.lastTickDirection) {
          direction = matched.lastTickDirection;
          const delta = (matched.lastTickDirection === 'up' ? 1 : -1) * (0.0004 + Math.random() * 0.0008);
          multiplier = 1 + delta;
        } else if (h.type === 'stock' || h.type === 'equity_mf' || h.type === 'gold') {
          const randDelta = (Math.random() * 2 - 1) * 0.0006;
          multiplier = 1 + randDelta;
          direction = randDelta >= 0 ? 'up' : 'down';
        }

        const newCurrentVal = Math.round(Number(h.currentValue) * multiplier * 100) / 100;

        return {
          ...h,
          currentValue: newCurrentVal,
          lastTickDirection: direction,
        };
      });
    });
  }, []);

  const totalInvested = holdings.reduce((sum, h) => sum + (Number(h.investedAmount) || 0), 0);
  const totalCurrentValue = holdings.reduce((sum, h) => sum + (Number(h.currentValue) || 0), 0);
  const totalProfitLoss = totalCurrentValue - totalInvested;
  const totalProfitLossPercent = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;
  const isProfit = totalProfitLoss >= 0;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav onRefreshData={fetchHoldings} />

      <LiveMarketTicker onMarketTick={handleMarketTick} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Investment Portfolio Ledger
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">
                {holdings.length} {holdings.length === 1 ? 'Asset' : 'Assets'} Tracked
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              My Holdings & Shares
            </h1>
          </div>

          <button
            type="button"
            onClick={() => handleOpenBuyMore(null)}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Holdings / Buy More Stocks</span>
          </button>
        </div>

        {/* Overall Investment Valuation & Profit/Loss Performance Screen */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {/* Card 1: Total Invested Money */}
          <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800 flex flex-col justify-between relative overflow-hidden group hover:border-slate-700 transition-all shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Invested</span>
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                {formatINR(totalInvested)}
              </h2>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <span>Principal Capital across {holdings.length} {holdings.length === 1 ? 'asset' : 'assets'}</span>
              </p>
            </div>
          </div>

          {/* Card 2: Current Market Value */}
          <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800 flex flex-col justify-between relative overflow-hidden group hover:border-slate-700 transition-all shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Market Value</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                {formatINR(totalCurrentValue)}
              </h2>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                <span>Live Valuation</span>
              </p>
            </div>
          </div>

          {/* Card 3: P&L (Profit & Loss) */}
          <div className={`glass-panel p-5 sm:p-6 rounded-3xl border flex flex-col justify-between relative overflow-hidden transition-all shadow-lg ${
            isProfit
              ? 'border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/20'
              : totalProfitLoss < 0
              ? 'border-rose-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/20'
              : 'border-slate-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall P&L</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                isProfit
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}>
                {isProfit ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2.5">
                <h2 className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${
                  isProfit ? 'text-emerald-400' : totalProfitLoss < 0 ? 'text-rose-400' : 'text-white'
                }`}>
                  {isProfit && totalProfitLoss > 0 ? '+' : ''}{formatINR(totalProfitLoss)}
                </h2>
                <span className={`inline-flex items-center text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                  isProfit
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}>
                  {isProfit && totalProfitLossPercent > 0 ? '+' : ''}{totalProfitLossPercent.toFixed(2)}%
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {totalInvested > 0
                  ? isProfit
                    ? `Generating ${((totalCurrentValue / totalInvested)).toFixed(2)}x total capital returns`
                    : `Underperforming by ${(Math.abs(totalProfitLossPercent)).toFixed(2)}%`
                  : 'No active holdings recorded yet'}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
            {TYPE_FILTERS.map((f) => {
              const Icon = f.icon;
              const isActive = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                      : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by stock, MF, or ticker..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
        </div>

        {/* Holdings Ledger Grid / Cards */}
        {filteredHoldings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHoldings.map((h, idx) => {
              const holdingId = h._id || h.id || idx;
              const name = h.name || h.assetName || 'Holding';
              const ticker = h.ticker || h.name?.split(' ')[0] || 'ASSET';
              const units = h.units || h.quantity || 1;
              const invested = h.investedAmount || h.buyPrice * units || 0;
              const currentVal = h.currentValue || h.currentPrice * units || invested;
              const pnl = currentVal - invested;
              const pnlPercent = invested > 0 ? (pnl / invested) * 100 : 0;
              const isProfit = pnl >= 0;
              const badge = getAssetBadge(h.type);
              const avgBuyPrice = units > 0 ? invested / units : 0;
              const currentUnitPrice = units > 0 ? currentVal / units : 0;

              return (
                <div
                  key={holdingId}
                  className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all group"
                >
                  <div>
                    {/* Top Row: Badge & Actions */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.color}`}
                      >
                        {badge.label}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDeleteHolding(holdingId)}
                        disabled={deletingId === holdingId}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Remove holding"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Asset Name & Ticker */}
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 mb-4">
                      <span className="font-mono font-semibold text-slate-300 uppercase">
                        {ticker}
                      </span>
                      <span>•</span>
                      <span>{h.category || 'General'}</span>
                      {h.source && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-400 text-[10px]">{h.source}</span>
                        </>
                      )}
                    </div>

                    {/* Shares Owned & Price Grid */}
                    <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-900 mb-4 font-mono text-xs">
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase">
                          Shares / Units Owned
                        </span>
                        <span className="text-white font-bold text-sm">
                          {Number(units).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase">
                          Avg Buy Price
                        </span>
                        <span className="text-slate-300 font-semibold">
                          ₹{Math.round(avgBuyPrice).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase">
                          Total Invested
                        </span>
                        <span className="text-slate-300 font-semibold">{formatINR(invested)}</span>
                      </div>

                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase">
                          Current Market Value
                        </span>
                        <span className="text-emerald-400 font-bold">{formatINR(currentVal)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Profit / Loss & Buy More Button */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">Total Return</span>
                      <span
                        className={`text-xs font-bold font-mono ${
                          isProfit ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isProfit ? '+' : ''}
                        {formatINR(pnl)} ({isProfit ? '+' : ''}
                        {pnlPercent.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/simulator', {
                            state: {
                              asset: {
                                symbol: ticker,
                                name: name,
                                price: currentUnitPrice || 1000,
                                cagr3y: '16%',
                                riskLevel: 'Moderate',
                                category:
                                  h.type === 'stock'
                                    ? 'Stock'
                                    : h.type === 'equity_mf'
                                    ? 'Mutual Fund'
                                    : 'Asset',
                              },
                            },
                          })
                        }
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all active:scale-[0.98]"
                        title="Simulate 5-Year Growth"
                      >
                        <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Simulate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenBuyMore(h)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-all active:scale-[0.98]"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Buy More</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 text-center relative overflow-hidden">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <Layers className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {searchQuery || activeFilter !== 'all'
                ? 'No Holdings Match Your Filter'
                : 'No Investment Holdings Recorded Yet'}
            </h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto mt-2 leading-relaxed">
              {searchQuery || activeFilter !== 'all'
                ? 'Try clearing your search query or selecting "All Holdings".'
                : 'Record the stocks, mutual funds, fixed deposits, or gold assets you own to track your shares, buy prices, and live returns.'}
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => handleOpenBuyMore(null)}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Your First Holding / Stock</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Add / Buy More Holdings Modal */}
      <AddHoldingModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setSelectedHoldingForBuyMore(null);
        }}
        onSuccess={fetchHoldings}
        initialHolding={selectedHoldingForBuyMore}
      />
    </div>
  );
};
