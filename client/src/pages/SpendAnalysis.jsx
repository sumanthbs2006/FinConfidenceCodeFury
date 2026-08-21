import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TopNav } from '../components/TopNav';
import { apiClient } from '../lib/apiClient';
import { SpendCategoryPieChart } from '../components/SpendCategoryPieChart';
import { SpendTrendChart } from '../components/SpendTrendChart';
import {
  CreditCard,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  Search,
  Filter,
  Calendar,
  Wallet,
  Target,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

export const SpendAnalysis = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchSpendData = useCallback(async () => {
    try {
      setLoading(true);
      const [summaryRes, txRes] = await Promise.all([
        apiClient.get('/spend/summary'),
        apiClient.get('/spend/transactions'),
      ]);

      if (summaryRes?.data) {
        setSummary(summaryRes.data);
      }
      if (txRes?.transactions) {
        setTransactions(txRes.transactions);
      }
    } catch (err) {
      console.error('Failed to load spend data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpendData();
  }, [fetchSpendData]);

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    if (categoryFilter !== 'all') {
      list = list.filter((t) => t.category === categoryFilter);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [transactions, categoryFilter, searchTerm]);

  const diagnostic = summary?.goalDiagnostic;
  const isHealthy = diagnostic?.conflictStatus === 'healthy';
  const isDeficit = diagnostic?.conflictStatus === 'deficit';

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <TopNav />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">
                Cash Flow & Spend Intelligence
              </span>
              <span className="text-xs text-slate-600">•</span>
              <span className="text-xs text-slate-400">
                {transactions.length} Transactions Monitored
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Spend Analysis & Goal Health
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/goals')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Review Active Goals</span>
            </button>
          </div>
        </div>

        {/* Goal Conflict Diagnostic Banner */}
        {diagnostic && (
          <div
            className={`p-6 rounded-2xl border mb-8 relative overflow-hidden transition-all ${
              isDeficit
                ? 'bg-gradient-to-r from-red-950/40 via-slate-900 to-amber-950/30 border-red-500/40 shadow-xl shadow-red-500/10'
                : isHealthy
                ? 'bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/30 border-emerald-500/40 shadow-xl shadow-emerald-500/10'
                : 'bg-gradient-to-r from-amber-950/40 via-slate-900 to-orange-950/30 border-amber-500/40 shadow-xl shadow-amber-500/10'
            }`}
          >
            <div className="flex flex-col md:flex-row items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                  isDeficit
                    ? 'bg-red-500/20 border-red-500/40 text-red-400 ring-2 ring-red-500/20'
                    : isHealthy
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 ring-2 ring-emerald-500/20'
                    : 'bg-amber-500/20 border-amber-500/40 text-amber-400 ring-2 ring-amber-500/20'
                }`}
              >
                {isDeficit ? (
                  <ShieldAlert className="w-6 h-6" />
                ) : isHealthy ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isDeficit
                        ? 'bg-red-500/20 text-red-300 border-red-500/40'
                        : isHealthy
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {isDeficit
                      ? 'Goal SIP Shortfall Warning'
                      : isHealthy
                      ? 'Healthy Cash Flow Surplus'
                      : 'Tight Cash Flow Buffer'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Committed SIPs: <strong className="text-white">{formatINR(diagnostic.totalCommittedGoalSip)}/mo</strong>
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {diagnostic.calloutMessage}
                </h3>

                {diagnostic.calloutRecommendation && (
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                    <strong className="text-emerald-400">Diagnostic Advice:</strong>{' '}
                    {diagnostic.calloutRecommendation}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Card 1: Avg Monthly Inflow */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Avg Monthly Inflows</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {formatINR(summary?.avgMonthlyInflow || 0)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Salary & primary earnings</p>
            </div>
          </div>

          {/* Card 2: Avg Monthly Outflow */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Avg Monthly Spend</span>
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 font-mono tracking-tight">
                {formatINR(summary?.avgMonthlyOutflow || 0)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Living expenses & SIPs</p>
            </div>
          </div>

          {/* Card 3: Net Monthly Surplus */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Net Monthly Surplus</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono tracking-tight">
                +{formatINR(summary?.avgMonthlySurplus || 0)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Free cash flow available</p>
            </div>
          </div>

          {/* Card 4: Top Category */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Top Expenditure</span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white truncate">
                {summary?.topSpendCategory?.category || 'Rent'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                {formatINR(summary?.topSpendCategory?.totalAmount || 0)} ({summary?.topSpendCategory?.percentage || 0}% of spend)
              </p>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        {summary?.hasData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <SpendCategoryPieChart
              data={summary.categoryBreakdown}
              totalSpend={summary.totalOutflow}
            />
            <SpendTrendChart data={summary.monthlyTrends} />
          </div>
        )}

        {/* Categorized Transactions Ledger */}
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>Categorized Cash Flow Ledger</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Showing {filteredTransactions.length} of {transactions.length} transactions
              </p>
            </div>

            {/* Filter & Search */}
            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search description or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 overflow-x-auto text-xs">
                {['all', 'Income', 'Rent', 'Investment SIP', 'Groceries', 'Dining', 'Utilities'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg transition-colors font-medium whitespace-nowrap text-[11px] ${
                      categoryFilter === cat
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat === 'all' ? 'All' : cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          {filteredTransactions.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-30 text-rose-400" />
              <p className="text-sm font-medium text-slate-400">No transactions match the selected filter</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800/80 text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Date</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-3">Category</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredTransactions.map((tx, idx) => {
                    const isPositive = tx.amount > 0;
                    return (
                      <tr key={tx.id || idx} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 px-4 sm:px-6 font-mono text-slate-400 text-[11px]">
                          {new Date(tx.date).toLocaleDateString(undefined, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white truncate max-w-[280px]">
                          {tx.description}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                            style={{
                              backgroundColor: `${tx.categoryColor}15`,
                              borderColor: `${tx.categoryColor}40`,
                              color: tx.categoryColor,
                            }}
                          >
                            {tx.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 text-right font-mono font-bold text-sm">
                          <span className={isPositive ? 'text-emerald-400' : 'text-rose-400'}>
                            {isPositive ? '+' : ''}
                            {formatINR(tx.amount)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
