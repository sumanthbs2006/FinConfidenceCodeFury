import React, { useState } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  Wallet,
  X,
  Sparkles,
  Layers,
  PieChart,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
};

const NET_WORTH_PRESETS = [
  { label: '₹1.0 Lakh', value: 100000, invested: 85000 },
  { label: '₹5.0 Lakhs', value: 500000, invested: 410000 },
  { label: '₹10.0 Lakhs', value: 1000000, invested: 820000 },
  { label: '₹25.0 Lakhs', value: 2500000, invested: 2000000 },
  { label: '₹50.0 Lakhs', value: 5000000, invested: 3900000 },
  { label: '₹1.0 Crore', value: 10000000, invested: 7500000 },
];

export const SetNetWorthModal = ({ isOpen, onClose, onSuccess, currentNetWorth = 0 }) => {
  const [netWorth, setNetWorth] = useState(currentNetWorth || 500000);
  const [investedAmount, setInvestedAmount] = useState(
    currentNetWorth ? Math.round(currentNetWorth * 0.85) : 410000
  );
  const [equityMfPercent, setEquityMfPercent] = useState(50);
  const [stocksPercent, setStocksPercent] = useState(25);
  const [debtPercent, setDebtPercent] = useState(15);
  const [goldPercent, setGoldPercent] = useState(10);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const nw = parseFloat(netWorth) || 0;
  const inv = parseFloat(investedAmount) || Math.round(nw * 0.85);

  const handleApplyPreset = (preset) => {
    setNetWorth(preset.value);
    setInvestedAmount(preset.invested);
    setError('');
  };

  const handleNetWorthChange = (val) => {
    const num = parseFloat(val);
    setNetWorth(val);
    if (!isNaN(num) && num > 0) {
      setInvestedAmount(Math.round(num * 0.85));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (nw <= 0) {
      setError('Please enter a total net worth greater than 0.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const res = await apiClient.post('/portfolio/networth/set', {
        totalNetWorth: nw,
        totalInvested: inv,
        distribution: {
          equityMfPercent,
          stocksPercent,
          debtPercent,
          goldPercent,
        },
      });

      if (res?.success) {
        if (onSuccess) onSuccess(res);
        onClose();
      }
    } catch (err) {
      console.error('Failed to set net worth:', err);
      setError(err.message || 'Failed to update net worth.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-xl rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto">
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
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Configure Total Net Worth</h2>
            <p className="text-xs text-slate-400">
              Enter your current total portfolio size to initialize your Wealth Office
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mb-5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Quick Fill Net Worth Presets:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NET_WORTH_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-all text-center"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Net Worth & Invested Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Current Total Net Worth (₹) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={netWorth}
                onChange={(e) => handleNetWorthChange(e.target.value)}
                placeholder="e.g. 500000"
                className="w-full px-4 py-2.5 text-sm font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Total Capital Invested (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={investedAmount}
                onChange={(e) => setInvestedAmount(e.target.value)}
                placeholder="e.g. 410000"
                className="w-full px-4 py-2.5 text-sm font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 font-bold"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Gains: {nw - inv >= 0 ? '+' : ''}
                {formatINR(nw - inv)} ({inv > 0 ? (((nw - inv) / inv) * 100).toFixed(1) : 0}%)
              </p>
            </div>
          </div>

          {/* Allocation Distribution Breakdown */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-emerald-400" />
              <span>Initial Asset Allocation Split:</span>
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Equity Mutual Funds (50%)</span>
                <span className="text-emerald-400 font-bold">{formatINR(nw * 0.5)}</span>
              </div>

              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Direct Equities (25%)</span>
                <span className="text-cyan-400 font-bold">{formatINR(nw * 0.25)}</span>
              </div>

              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Fixed Deposits & Debt (15%)</span>
                <span className="text-blue-400 font-bold">{formatINR(nw * 0.15)}</span>
              </div>

              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Gold & SGBs (10%)</span>
                <span className="text-amber-400 font-bold">{formatINR(nw * 0.1)}</span>
              </div>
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
                  <span>Configuring Portfolio...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save & Apply Net Worth</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
