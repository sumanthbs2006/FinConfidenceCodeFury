import React, { useState } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  ArrowDownUp,
  X,
  TrendingUp,
  Wallet,
  Sparkles,
  CreditCard,
  PiggyBank,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const INCOME_PRESETS = [
  { label: '₹50k/mo', income: 50000, expenses: 32000, sip: 12000 },
  { label: '₹1.0L/mo', income: 100000, expenses: 60000, sip: 25000 },
  { label: '₹1.5L/mo', income: 150000, expenses: 85000, sip: 45000 },
  { label: '₹2.5L/mo', income: 250000, expenses: 135000, sip: 80000 },
];

export const EditCashFlowModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const [monthlyIncome, setMonthlyIncome] = useState(
    initialData?.monthlyIncome !== undefined ? initialData.monthlyIncome : ''
  );
  const [monthlyExpenses, setMonthlyExpenses] = useState(
    initialData?.monthlyExpenses !== undefined ? initialData.monthlyExpenses : ''
  );
  const [monthlySip, setMonthlySip] = useState(
    initialData?.monthlySip !== undefined ? initialData.monthlySip : ''
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const income = parseFloat(monthlyIncome) || 0;
  const expenses = parseFloat(monthlyExpenses) || 0;
  const sip = parseFloat(monthlySip) || 0;
  const totalOutflow = expenses + sip;
  const surplus = income - totalOutflow;
  const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;

  const handleApplyPreset = (preset) => {
    setMonthlyIncome(preset.income);
    setMonthlyExpenses(preset.expenses);
    setMonthlySip(preset.sip);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (income <= 0) {
      setError('Please enter a valid monthly income.');
      return;
    }
    if (expenses < 0) {
      setError('Monthly expenses cannot be negative.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      const res = await apiClient.post('/portfolio/cashflow/update', {
        monthlyIncome: income,
        monthlyExpenses: expenses,
        monthlySip: sip,
      });

      if (res?.success) {
        if (onSuccess) onSuccess(res);
        onClose();
      }
    } catch (err) {
      console.error('Failed to update cashflow:', err);
      setError(err.message || 'Failed to save monthly cashflow.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ArrowDownUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Monthly Cash Flow Settings</h2>
            <p className="text-xs text-slate-400">
              Set your monthly salary inflow and living expenditures
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mb-5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Quick Fill Salary Presets:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {INCOME_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-all text-center"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Monthly Inflow / Income */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Monthly Inflow / Take-Home Salary (₹) *</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(e.target.value)}
              placeholder="e.g. 100000"
              className="w-full px-4 py-2.5 text-sm font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 font-bold"
            />
          </div>

          {/* Monthly Outflow / Living Expenses */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-rose-400" />
              <span>Monthly Living Expenses & Bills (₹) *</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              value={monthlyExpenses}
              onChange={(e) => setMonthlyExpenses(e.target.value)}
              placeholder="e.g. 60000"
              className="w-full px-4 py-2.5 text-sm font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 font-bold"
            />
          </div>

          {/* Monthly SIP / Investment Outflow */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <PiggyBank className="w-3.5 h-3.5 text-purple-400" />
              <span>Monthly SIP & Mutual Fund Investments (₹)</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={monthlySip}
              onChange={(e) => setMonthlySip(e.target.value)}
              placeholder="e.g. 25000"
              className="w-full px-4 py-2.5 text-sm font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Live Calculated Surplus Box */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Total Monthly Outflows:</span>
              <span className="text-slate-200 font-bold">{formatINR(totalOutflow)}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Net Monthly Savings Surplus:</span>
              <span className={`font-bold ${surplus >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {surplus >= 0 ? '+' : ''}
                {formatINR(surplus)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-slate-800/80">
              <span className="text-slate-400">Personal Savings Rate:</span>
              <span className="font-bold text-emerald-400">{savingsRate}% of Income</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Saving Cash Flow...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save & Update Velocity Chart</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
