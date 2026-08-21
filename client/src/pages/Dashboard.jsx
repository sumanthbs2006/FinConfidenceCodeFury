import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TopNav } from '../components/TopNav';
import { apiClient } from '../lib/apiClient';
import { AllocationPieChart } from '../components/AllocationPieChart';
import { CashFlowChart } from '../components/CashFlowChart';
import { HoldingsTable } from '../components/HoldingsTable';
import { CsvUploadModal } from '../components/CsvUploadModal';
import { AddHoldingModal } from '../components/AddHoldingModal';
import { LoadSampleDataButton } from '../components/LoadSampleDataButton';
import { RiskMismatchBanner } from '../components/RiskMismatchBanner';
import { InsightsCard } from '../components/InsightsCard';
import { InsightsChatModal } from '../components/InsightsChatModal';
import { LiveMarketTicker } from '../components/LiveMarketTicker';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  UploadCloud,
  Sparkles,
  PieChart as PieIcon,
  RotateCcw,
  PlusCircle,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  Info,
  Trash2,
  Bot,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

export const Dashboard = () => {
  const { user, mongoUser, refreshMongoUser } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isAddHoldingOpen, setIsAddHoldingOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [clearingData, setClearingData] = useState(false);

  const fetchPortfolioData = useCallback(async () => {
    try {
      setLoading(true);
      const [summaryRes, holdingsRes, riskRes] = await Promise.all([
        apiClient.get('/portfolio/summary'),
        apiClient.get('/portfolio/holdings'),
        apiClient.get('/portfolio/risk-check').catch(() => null),
      ]);

      if (summaryRes?.data) {
        setSummary(summaryRes.data);
      }
      if (holdingsRes?.holdings) {
        setHoldings(holdingsRes.holdings);
      }
      if (riskRes?.data) {
        setRiskData(riskRes.data);
      }
      await refreshMongoUser();
    } catch (err) {
      console.error('Failed to load portfolio data:', err);
    } finally {
      setLoading(false);
    }
  }, [refreshMongoUser]);

  useEffect(() => {
    fetchPortfolioData();
  }, [fetchPortfolioData]);

  const handleClearPortfolio = async () => {
    if (!window.confirm('Are you sure you want to clear your current holdings and transactions?')) {
      return;
    }
    try {
      setClearingData(true);
      await apiClient.delete('/portfolio/clear');
      await fetchPortfolioData();
    } catch (err) {
      console.error('Failed to clear portfolio:', err);
      alert('Failed to clear portfolio data.');
    } finally {
      setClearingData(false);
    }
  };

  const getProfileTheme = (profile) => {
    switch (profile) {
      case 'Conservative':
        return {
          badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
          title: 'Conservative',
        };
      case 'Aggressive':
        return {
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          title: 'Aggressive',
        };
      case 'Balanced':
      default:
        return {
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          title: 'Balanced',
        };
    }
  };

  const profileTheme = getProfileTheme(mongoUser?.riskProfile);
  const isGain = (summary?.totalGainLoss || 0) >= 0;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav />

      {/* Real-time Live Market Ticker for Indian Stocks, Mutual Funds & Indices */}
      <LiveMarketTicker onMarketTick={fetchPortfolioData} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Risk Mismatch Alert Banner */}
        {riskData && <RiskMismatchBanner riskData={riskData} />}

        {/* Header Title & Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Wealth Office Overview
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">
                {summary?.hasData ? `${summary.holdingCount} Assets Tracked` : 'No Active Portfolio'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Portfolio Intelligence & Net Worth
            </h1>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsChatOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all"
            >
              <Bot className="w-4 h-4" />
              <span>AI Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddHoldingOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Holding</span>
            </button>

            <LoadSampleDataButton onSuccess={fetchPortfolioData} />

            <button
              type="button"
              onClick={() => setIsCsvModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-medium text-xs border border-slate-700 transition-all active:scale-[0.98]"
            >
              <UploadCloud className="w-4 h-4 text-emerald-400" />
              <span>Import CSV</span>
            </button>

            {summary?.hasData && (
              <button
                type="button"
                onClick={handleClearPortfolio}
                disabled={clearingData}
                className="p-2.5 rounded-xl bg-slate-900 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 border border-slate-800 hover:border-rose-500/30 transition-all text-xs"
                title="Clear Portfolio Data"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Card 1: Total Net Worth */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Total Net Worth</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {formatINR(summary?.totalNetWorth || 0)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
                <span>Invested:</span>
                <span className="text-slate-300 font-semibold">{formatINR(summary?.totalInvested || 0)}</span>
              </p>
            </div>
          </div>

          {/* Card 2: Total Returns (P&L) */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Total Gain / P&L</span>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                  isGain
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                }`}
              >
                {isGain ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <p
                  className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${
                    isGain ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isGain ? '+' : ''}
                  {formatINR(summary?.totalGainLoss || 0)}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold mt-1 px-2 py-0.5 rounded ${
                  isGain
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}
              >
                {isGain ? '+' : ''}
                {(summary?.totalGainLossPercent || 0).toFixed(2)}% Overall Returns
              </span>
            </div>
          </div>

          {/* Card 3: Asset Diversity */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Asset Diversity</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {summary?.holdingCount || 0}{' '}
                <span className="text-base font-normal text-slate-400">Holdings</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Across {summary?.allocationByType?.length || 0} distinct asset classes
              </p>
            </div>
          </div>

          {/* Card 4: Stated Risk Profile */}
          <div
            onClick={() => navigate('/risk-result')}
            className="glass-panel glass-panel-hover p-5 rounded-2xl border border-slate-800 flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Calibrated Profile</span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${profileTheme.badge}`}
                >
                  {mongoUser?.riskProfile || 'Balanced'}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {mongoUser?.riskScore != null ? `${mongoUser.riskScore}/100` : 'Calibrated'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1 group-hover:text-emerald-300 transition-colors">
                <span>View Target Model</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </p>
            </div>
          </div>
        </div>

        {/* Empty State Banner */}
        {!loading && !summary?.hasData && (
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 text-center mb-8 relative overflow-hidden">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <FileSpreadsheet className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Your Wealth Office is Ready to Populate
            </h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto mt-2 leading-relaxed">
              Experience the unified dashboard with simulated realistic Indian mutual funds, equities, debt, and cash flow history, or add manual holdings with anti-hype risk checks.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <LoadSampleDataButton
                onSuccess={fetchPortfolioData}
                className="w-full sm:w-auto px-6 py-3 text-sm"
              />

              <button
                type="button"
                onClick={() => setIsAddHoldingOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>Add Holding Manually</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCsvModalOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-all"
              >
                <UploadCloud className="w-4 h-4 text-emerald-400" />
                <span>Upload Custom CSV</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Insights & Charts Section */}
        {summary?.hasData && (
          <div className="space-y-8">
            {/* Claude AI Insights Card */}
            <InsightsCard onOpenChat={() => setIsChatOpen(true)} />

            {/* Visual Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AllocationPieChart
                data={summary.allocationByType}
                totalNetWorth={summary.totalNetWorth}
              />
              <CashFlowChart data={summary.cashFlowHistory} />
            </div>

            {/* Holdings Table */}
            <HoldingsTable holdings={holdings} />
          </div>
        )}
      </main>

      {/* CSV Upload Modal */}
      <CsvUploadModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onSuccess={() => {
          setIsCsvModalOpen(false);
          fetchPortfolioData();
        }}
      />

      {/* Add Holding Modal with Anti-Hype Reality Check */}
      <AddHoldingModal
        isOpen={isAddHoldingOpen}
        onClose={() => setIsAddHoldingOpen(false)}
        onSuccess={fetchPortfolioData}
      />

      {/* Grounded AI Assistant Chat Modal */}
      <InsightsChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
};
