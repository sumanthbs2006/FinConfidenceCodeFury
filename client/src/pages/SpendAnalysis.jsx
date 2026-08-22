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
  Home,
  Utensils,
  ShoppingBasket,
  Zap,
  Car,
  PiggyBank,
  Check,
  Calculator,
  PieChart,
  HelpCircle,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const BUDGET_PRESETS = [
  {
    label: '₹75k Tech / Early Pro',
    salary: 75000,
    rent: 20000,
    groceries: 12000,
    dining: 5000,
    orderIn: 4500,
    utilities: 3500,
    transport: 4000,
    shopping: 4000,
    sip: 18000,
  },
  {
    label: '₹1.2L Urban Professional',
    salary: 120000,
    rent: 32000,
    groceries: 18000,
    dining: 8000,
    orderIn: 6500,
    utilities: 5500,
    transport: 6000,
    shopping: 7000,
    sip: 32000,
  },
  {
    label: '₹2.0L Senior / Couple',
    salary: 200000,
    rent: 50000,
    groceries: 28000,
    dining: 14000,
    orderIn: 9000,
    utilities: 8000,
    transport: 10000,
    shopping: 12000,
    sip: 60000,
  },
];

export const SpendAnalysis = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Interactive Live Budget Inputs (Default at 0 / empty until user makes changes)
  const [salary, setSalary] = useState('');
  const [rent, setRent] = useState('');
  const [groceries, setGroceries] = useState('');
  const [dining, setDining] = useState('');
  const [orderIn, setOrderIn] = useState('');
  const [utilities, setUtilities] = useState('');
  const [transport, setTransport] = useState('');
  const [shopping, setShopping] = useState('');
  const [sip, setSip] = useState('');

  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetSuccessMessage, setBudgetSuccessMessage] = useState('');

  const fetchSpendData = useCallback(async () => {
    try {
      setLoading(true);
      const [summaryRes, txRes] = await Promise.all([
        apiClient.get('/spend/summary'),
        apiClient.get('/spend/transactions'),
      ]);

      if (summaryRes?.data) {
        setSummary(summaryRes.data);

        // Restore previously saved budget inputs from user's database profile
        if (summaryRes.data.budgetBreakdown) {
          const b = summaryRes.data.budgetBreakdown;
          if (b.monthlySalary !== undefined || b.salary !== undefined) {
            setSalary(b.monthlySalary ?? b.salary ?? '');
          }
          if (b.rent !== undefined) setRent(b.rent ?? '');
          if (b.groceries !== undefined) setGroceries(b.groceries ?? '');
          if (b.dining !== undefined) setDining(b.dining ?? '');
          if (b.orderIn !== undefined) setOrderIn(b.orderIn ?? '');
          if (b.utilities !== undefined) setUtilities(b.utilities ?? '');
          if (b.transport !== undefined) setTransport(b.transport ?? '');
          if (b.shopping !== undefined) setShopping(b.shopping ?? '');
          if (b.sip !== undefined) setSip(b.sip ?? '');
        }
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

  // Apply preset
  const handleApplyPreset = (p) => {
    setSalary(p.salary);
    setRent(p.rent);
    setGroceries(p.groceries);
    setDining(p.dining);
    setOrderIn(p.orderIn);
    setUtilities(p.utilities);
    setTransport(p.transport);
    setShopping(p.shopping);
    setSip(p.sip);
  };

  // Dynamic live calculation
  const totalLivingExpenses =
    (parseFloat(rent) || 0) +
    (parseFloat(groceries) || 0) +
    (parseFloat(dining) || 0) +
    (parseFloat(orderIn) || 0) +
    (parseFloat(utilities) || 0) +
    (parseFloat(transport) || 0) +
    (parseFloat(shopping) || 0);

  const totalMonthlySpend = totalLivingExpenses + (parseFloat(sip) || 0);
  const totalSalary = parseFloat(salary) || 0;
  const netSurplus = totalSalary - totalMonthlySpend;

  // Breakdown list for table & top spend calculation
  const expenseItems = useMemo(() => {
    const items = [
      {
        id: 'rent',
        category: 'Rent & Housing',
        amount: parseFloat(rent) || 0,
        color: '#3B82F6',
        icon: Home,
        note: 'Fixed essential accommodation cost',
      },
      {
        id: 'groceries',
        category: 'Groceries & Essentials',
        amount: parseFloat(groceries) || 0,
        color: '#10B981',
        icon: ShoppingBasket,
        note: 'Supermarket & household staples',
      },
      {
        id: 'dining',
        category: 'Dining Out & Restaurants',
        amount: parseFloat(dining) || 0,
        color: '#F59E0B',
        icon: Utensils,
        note: 'Social dining & weekend cafe outings',
      },
      {
        id: 'orderIn',
        category: 'Food Delivery (Swiggy/Zomato)',
        amount: parseFloat(orderIn) || 0,
        color: '#EF4444',
        icon: ShoppingBag,
        note: 'Discretionary online food delivery',
      },
      {
        id: 'utilities',
        category: 'Utilities & Broadband',
        amount: parseFloat(utilities) || 0,
        color: '#06B6D4',
        icon: Zap,
        note: 'Electricity, water, gas & WiFi',
      },
      {
        id: 'transport',
        category: 'Transport & Fuel',
        amount: parseFloat(transport) || 0,
        color: '#8B5CF6',
        icon: Car,
        note: 'Metro, cab rides & vehicle fuel',
      },
      {
        id: 'shopping',
        category: 'Shopping & Discretionary',
        amount: parseFloat(shopping) || 0,
        color: '#EC4899',
        icon: CreditCard,
        note: 'Apparel, electronics & personal care',
      },
      {
        id: 'sip',
        category: 'Investment SIPs & Wealth',
        amount: parseFloat(sip) || 0,
        color: '#14B8A6',
        icon: PiggyBank,
        note: 'Direct wealth accumulation compounding',
      },
    ];

    return items
      .map((item) => ({
        ...item,
        percentage: totalMonthlySpend > 0 ? (item.amount / totalMonthlySpend) * 100 : 0,
        annualized: item.amount * 12,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [rent, groceries, dining, orderIn, utilities, transport, shopping, sip, totalMonthlySpend]);

  const hasAnyExpense = expenseItems.some((i) => i.amount > 0);
  const topExpense = hasAnyExpense
    ? expenseItems.find((i) => i.amount > 0)
    : { category: 'None Entered Yet', amount: 0, percentage: 0 };

  // Local storage quick restore on user change
  useEffect(() => {
    if (user?.uid) {
      try {
        const cached = localStorage.getItem(`finconfidence_budget_${user.uid}`);
        if (cached) {
          const b = JSON.parse(cached);
          if (b) {
            if (b.monthlySalary !== undefined) setSalary(b.monthlySalary);
            if (b.rent !== undefined) setRent(b.rent);
            if (b.groceries !== undefined) setGroceries(b.groceries);
            if (b.dining !== undefined) setDining(b.dining);
            if (b.orderIn !== undefined) setOrderIn(b.orderIn);
            if (b.utilities !== undefined) setUtilities(b.utilities);
            if (b.transport !== undefined) setTransport(b.transport);
            if (b.shopping !== undefined) setShopping(b.shopping);
            if (b.sip !== undefined) setSip(b.sip);
          }
        }
      } catch (e) {
        // ignore
      }
    }
  }, [user?.uid]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setSavingBudget(true);
    setBudgetSuccessMessage('');

    const budgetPayload = {
      monthlySalary: totalSalary,
      rent: parseFloat(rent) || 0,
      groceries: parseFloat(groceries) || 0,
      dining: parseFloat(dining) || 0,
      orderIn: parseFloat(orderIn) || 0,
      utilities: parseFloat(utilities) || 0,
      transport: parseFloat(transport) || 0,
      shopping: parseFloat(shopping) || 0,
      sip: parseFloat(sip) || 0,
    };

    if (user?.uid) {
      localStorage.setItem(`finconfidence_budget_${user.uid}`, JSON.stringify(budgetPayload));
    }

    try {
      const res = await apiClient.post('/spend/budget/set', budgetPayload);

      if (res?.success) {
        setBudgetSuccessMessage('Monthly cash flow & categorized spend calculated and saved!');
        await fetchSpendData();
        setTimeout(() => setBudgetSuccessMessage(''), 4000);
      }
    } catch (err) {
      console.error('Failed to save budget:', err);
      alert('Failed to save budget.');
    } finally {
      setSavingBudget(false);
    }
  };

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
                {transactions.length > 0
                  ? `${transactions.length} Transactions Monitored`
                  : 'Interactive Budget Calculator'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Spend Analysis & Cash Flow Planning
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

        {/* 4 Summary Metric Cards (Dynamically Reflects User's Inputs) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Card 1: Avg Monthly Inflow */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Monthly Salary / Inflow</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {formatINR(totalSalary)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Salary & primary earnings</p>
            </div>
          </div>

          {/* Card 2: Avg Monthly Outflow */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Total Monthly Spend</span>
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 font-mono tracking-tight">
                {formatINR(totalMonthlySpend)}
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
              <p
                className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${
                  netSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {netSurplus >= 0 ? '+' : ''}
                {formatINR(netSurplus)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {netSurplus >= 0 ? 'Free cash flow available' : 'Monthly budget deficit'}
              </p>
            </div>
          </div>

          {/* Card 4: Top Expenditure (Calculated) */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Top Expenditure</span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-extrabold text-white truncate">
                {topExpense.category}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                {hasAnyExpense
                  ? `${formatINR(topExpense.amount)} (${topExpense.percentage.toFixed(1)}% of total spend)`
                  : 'Enter expenses below or pick a preset'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Monthly Budget Calculator Form */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-400" />
                <span>Monthly Income & Expenditure Calculator</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Type your monthly salary and categorized expenses to instantly analyze your highest spending categories
              </p>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">Presets:</span>
              {BUDGET_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition-all"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSaveBudget} className="space-y-6">
            {/* Row 1: Salary, Rent, Groceries */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Monthly Take-Home Salary (₹) *</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold bg-slate-900/80 border border-slate-800 rounded-xl text-emerald-400 focus:outline-none focus:border-emerald-500/50"
                  placeholder="120000"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-blue-400" />
                  <span>Rent & Housing (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="30000"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <ShoppingBasket className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Groceries & Provisions (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={groceries}
                  onChange={(e) => setGroceries(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="16000"
                />
              </div>
            </div>

            {/* Row 2: Dining, Food Delivery, Utilities */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5 text-amber-400" />
                  <span>Dining Out & Restaurants (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={dining}
                  onChange={(e) => setDining(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="8000"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-rose-400" />
                  <span>Food Delivery / Order In (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={orderIn}
                  onChange={(e) => setOrderIn(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="6500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Utilities & Broadband (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={utilities}
                  onChange={(e) => setUtilities(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="5000"
                />
              </div>
            </div>

            {/* Row 3: Transport, Shopping, Investment SIP */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-purple-400" />
                  <span>Transport, Fuel & Cabs (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="5500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-pink-400" />
                  <span>Shopping & Lifestyle (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={shopping}
                  onChange={(e) => setShopping(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="7000"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <PiggyBank className="w-3.5 h-3.5 text-teal-400" />
                  <span>Mutual Fund SIPs / Savings (₹)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={sip}
                  onChange={(e) => setSip(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  placeholder="32000"
                />
              </div>
            </div>

            {budgetSuccessMessage && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{budgetSuccessMessage}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <span>Top Spend:</span>
                <strong className="text-white">{topExpense.category}</strong>
                <span>({formatINR(topExpense.amount)} • {topExpense.percentage.toFixed(1)}% of total)</span>
              </div>

              <button
                type="submit"
                disabled={savingBudget}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {savingBudget ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Calculating & Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save & Update Spend Ledger</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Detailed Categorized Expense Breakdown Table */}
        <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden mb-8 shadow-xl">
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-emerald-400" />
                <span>Categorized Monthly Expenditure Breakdown</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Ranked by expenditure volume with annualized cost and budget share percentage
              </p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {expenseItems.length} Categories Ranked
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/70 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                <tr>
                  <th className="py-3.5 px-6">Rank & Category</th>
                  <th className="py-3.5 px-4 text-right">Monthly Amount</th>
                  <th className="py-3.5 px-4">Share of Spend</th>
                  <th className="py-3.5 px-4 text-right">Annualized Total</th>
                  <th className="py-3.5 px-6">Smart Budget Insight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {expenseItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isTop = idx === 0;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-800/30 transition-colors ${
                        isTop ? 'bg-purple-500/5 font-medium' : ''
                      }`}
                    >
                      {/* Rank & Category */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center ${
                              isTop
                                ? 'bg-purple-500 text-white shadow-sm'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${item.color}15`, color: item.color }}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-white font-semibold text-xs block">
                                {item.category}
                              </span>
                              {isTop && (
                                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">
                                  Highest Expenditure
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Monthly Amount */}
                      <td className="py-4 px-4 text-right font-mono font-bold text-sm text-white">
                        {formatINR(item.amount)}
                      </td>

                      {/* Share of Spend with Visual Progress Bar */}
                      <td className="py-4 px-4 min-w-[140px]">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono text-slate-300">
                            <span>{item.percentage.toFixed(1)}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, item.percentage)}%`,
                                backgroundColor: item.color,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Annualized Total */}
                      <td className="py-4 px-4 text-right font-mono text-slate-300 text-xs">
                        {formatINR(item.annualized)}/yr
                      </td>

                      {/* Insight / Note */}
                      <td className="py-4 px-6 text-slate-400 text-[11px]">
                        {item.note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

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
              <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-30 text-emerald-400" />
              <p className="text-sm font-bold text-slate-300">₹0 Transactions Recorded</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No cash flow transactions yet. Enter your monthly salary and categorized expenses in the calculator above and click "Save & Update Spend Ledger".
              </p>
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
