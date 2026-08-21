import React, { useState } from 'react';
import { apiClient } from '../lib/apiClient';
import { RealityCheckNote } from './RealityCheckNote';
import {
  PlusCircle,
  X,
  Layers,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

const ASSET_TYPES = [
  { id: 'stock', label: 'Direct Stock / Equity' },
  { id: 'equity_mf', label: 'Equity Mutual Fund' },
  { id: 'debt_mf', label: 'Debt / Fixed Income Fund' },
  { id: 'gold', label: 'Gold & Commodities' },
  { id: 'sip', label: 'Systematic Investment Plan (SIP)' },
  { id: 'other', label: 'Alternative / Other' },
];

const CATEGORIES = [
  'Small Cap',
  'Mid Cap',
  'Large Cap',
  'Flexi Cap',
  'Thematic / Sectoral',
  'Debt',
  'Gold',
  'General',
];

const POPULAR_PRESETS = [
  {
    label: 'Tata Motors',
    icon: '🚗',
    name: 'Tata Motors Passenger Vehicles Ltd.',
    type: 'stock',
    category: 'Mid Cap',
    units: 45,
    investedAmount: 32760,
    currentValue: 48834,
  },
  {
    label: 'Parag Parikh Flexi Cap',
    icon: '🌿',
    name: 'Parag Parikh Flexi Cap Fund - Direct Growth',
    type: 'equity_mf',
    category: 'Flexi Cap',
    units: 2400,
    investedAmount: 150000,
    currentValue: 197160,
  },
  {
    label: 'HDFC Bank',
    icon: '🏦',
    name: 'HDFC Bank Ltd.',
    type: 'stock',
    category: 'Large Cap',
    units: 80,
    investedAmount: 134400,
    currentValue: 131368,
  },
  {
    label: 'Gold (SGB)',
    icon: '🪙',
    name: 'Sovereign Gold Bond 2.5% (SGB 2028 IV)',
    type: 'gold',
    category: 'Gold',
    units: 10,
    investedAmount: 58000,
    currentValue: 71200,
  },
  {
    label: 'UTI Nifty 50',
    icon: '📈',
    name: 'UTI Nifty 50 Index Fund - Direct Plan',
    type: 'equity_mf',
    category: 'Large Cap',
    units: 750,
    investedAmount: 100000,
    currentValue: 129675,
  },
];

export const AddHoldingModal = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1); // 1: Form, 2: Reality Check Nudge
  const [name, setName] = useState('Tata Motors Passenger Vehicles Ltd.');
  const [type, setType] = useState('stock');
  const [category, setCategory] = useState('Mid Cap');
  const [units, setUnits] = useState(45);
  const [investedAmount, setInvestedAmount] = useState(32760);
  const [currentValue, setCurrentValue] = useState(48834);

  const [benchmarkData, setBenchmarkData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkingReality, setCheckingReality] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleApplyPreset = (preset) => {
    setName(preset.name);
    setType(preset.type);
    setCategory(preset.category);
    setUnits(preset.units);
    setInvestedAmount(preset.investedAmount);
    setCurrentValue(preset.currentValue);
    setError('');
  };

  const handleNextToRealityCheck = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the asset/holding name.');
      return;
    }
    if (Number(investedAmount) <= 0 || Number(currentValue) <= 0) {
      setError('Invested and Current values must be greater than 0.');
      return;
    }

    setCheckingReality(true);
    setError('');

    try {
      const res = await apiClient.post('/portfolio/reality-check', {
        name: name.trim(),
        type,
        category,
      });

      if (res?.data) {
        setBenchmarkData(res.data);
        setStep(2); // Advance to Reality Check Nudge
      }
    } catch (err) {
      console.error('Reality check error:', err);
      setError(err.message || 'Failed to fetch volatility comparison.');
    } finally {
      setCheckingReality(false);
    }
  };

  const handleFinalConfirm = async () => {
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        name: name.trim(),
        type,
        category,
        units: Number(units) || 1,
        investedAmount: Number(investedAmount),
        currentValue: Number(currentValue),
      };

      const response = await apiClient.post('/portfolio/holdings', payload);
      if (onSuccess) {
        onSuccess(response.holding);
      }
      handleResetAndClose();
    } catch (err) {
      console.error('Add holding error:', err);
      setError(err.message || 'Failed to persist holding.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setName('Tata Motors Passenger Vehicles Ltd.');
    setType('stock');
    setCategory('Mid Cap');
    setUnits(45);
    setInvestedAmount(32760);
    setCurrentValue(48834);
    setError('');
    setBenchmarkData(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-xl rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Step 1: Form */}
        {step === 1 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Add Portfolio Holding</h2>
                <p className="text-xs text-slate-400">
                  Manually record a stock, mutual fund, debt, or gold asset
                </p>
              </div>
            </div>

            {/* Quick Presets Bar */}
            <div className="mb-4">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Quick Fill Indian Presets:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {POPULAR_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-[11px] transition-all flex items-center gap-1.5"
                  >
                    <span>{p.icon}</span>
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleNextToRealityCheck} className="space-y-4">
              {/* Asset Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Asset / Holding Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tata Motors Ltd, Quant Small Cap Fund, SGB 2028"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              {/* Type & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Asset Class
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  >
                    {ASSET_TYPES.map((t) => (
                      <option key={t.id} value={t.id} className="bg-slate-900">
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Market Cap / Sector Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-900">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Units & Values Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Units / Qty
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Invested Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="100"
                    required
                    value={investedAmount}
                    onChange={(e) => setInvestedAmount(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Current Value (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="100"
                    required
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              {/* Error Notice */}
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={checkingReality}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {checkingReality ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Checking Risk...</span>
                    </>
                  ) : (
                    <>
                      <span>Review Risk Context</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 2: Reality Check Nudge */}
        {step === 2 && benchmarkData && (
          <div className="space-y-6">
            <RealityCheckNote
              holdingData={{
                name,
                type,
                category,
                investedAmount: Number(investedAmount),
                currentValue: Number(currentValue),
              }}
              benchmarkData={benchmarkData}
            />

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                Back to Edit
              </button>

              <button
                type="button"
                onClick={handleFinalConfirm}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Adding to Portfolio...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Add to Portfolio</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
