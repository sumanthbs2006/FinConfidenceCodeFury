import React, { useState, useEffect } from 'react';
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
  Plus,
  Minus,
  Calculator,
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
    buyPrice: 728.0,
    currentPrice: 1085.2,
  },
  {
    label: 'Parag Parikh Flexi Cap',
    icon: '🌿',
    name: 'Parag Parikh Flexi Cap Fund - Direct Growth',
    type: 'equity_mf',
    category: 'Flexi Cap',
    units: 2400,
    buyPrice: 62.5,
    currentPrice: 82.15,
  },
  {
    label: 'HDFC Bank',
    icon: '🏦',
    name: 'HDFC Bank Ltd.',
    type: 'stock',
    category: 'Large Cap',
    units: 80,
    buyPrice: 1680.0,
    currentPrice: 1642.1,
  },
  {
    label: 'Gold (SGB)',
    icon: '🪙',
    name: 'Sovereign Gold Bond 2.5% (SGB 2028 IV)',
    type: 'gold',
    category: 'Gold',
    units: 10,
    buyPrice: 5800.0,
    currentPrice: 7120.0,
  },
  {
    label: 'UTI Nifty 50',
    icon: '📈',
    name: 'UTI Nifty 50 Index Fund - Direct Plan',
    type: 'equity_mf',
    category: 'Large Cap',
    units: 750,
    buyPrice: 133.33,
    currentPrice: 172.9,
  },
];

export const AddHoldingModal = ({
  isOpen,
  onClose,
  onSuccess,
  initialHolding = null,
}) => {
  const [step, setStep] = useState(1); // 1: Form, 2: Reality Check Nudge
  const [name, setName] = useState('Tata Motors Passenger Vehicles Ltd.');
  const [type, setType] = useState('stock');
  const [category, setCategory] = useState('Mid Cap');
  const [units, setUnits] = useState(45);
  const [buyPrice, setBuyPrice] = useState(728.0);
  const [currentPrice, setCurrentPrice] = useState(1085.2);
  const [investedAmount, setInvestedAmount] = useState(32760);
  const [currentValue, setCurrentValue] = useState(48834);

  const [benchmarkData, setBenchmarkData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkingReality, setCheckingReality] = useState(false);
  const [error, setError] = useState('');

  // Populate from initialHolding when provided (e.g. clicking "Buy More" on a stock)
  useEffect(() => {
    if (initialHolding) {
      const hName = initialHolding.name || initialHolding.assetName || '';
      const hType = initialHolding.type || 'stock';
      const hCat = initialHolding.category || 'Large Cap';
      const hUnits = initialHolding.units || initialHolding.quantity || 10;
      const hInvested = initialHolding.investedAmount || initialHolding.buyPrice * hUnits || 50000;
      const hCurrentVal = initialHolding.currentValue || initialHolding.currentPrice * hUnits || hInvested;
      const bPrice = hUnits > 0 ? hInvested / hUnits : 1000;
      const cPrice = hUnits > 0 ? hCurrentVal / hUnits : bPrice;

      setName(hName);
      setType(hType);
      setCategory(hCat);
      setUnits(hUnits);
      setBuyPrice(Math.round(bPrice * 100) / 100);
      setCurrentPrice(Math.round(cPrice * 100) / 100);
      setInvestedAmount(Math.round(hInvested));
      setCurrentValue(Math.round(hCurrentVal));
    }
  }, [initialHolding, isOpen]);

  if (!isOpen) return null;

  // Dynamic automatic calculation when units change
  const handleUnitsChange = (val) => {
    const numUnits = parseFloat(val);
    setUnits(val);

    if (!isNaN(numUnits) && numUnits >= 0) {
      const calculatedInvested = Math.round(numUnits * (buyPrice || 1000));
      const calculatedCurrent = Math.round(numUnits * (currentPrice || buyPrice || 1000));
      setInvestedAmount(calculatedInvested);
      setCurrentValue(calculatedCurrent);
    }
  };

  // Adjust units by delta (+1, +5, +10, -1, -5, -10)
  const adjustUnits = (delta) => {
    const currentNum = parseFloat(units) || 0;
    const newNum = Math.max(1, currentNum + delta);
    handleUnitsChange(newNum);
  };

  // Dynamic calculation when buy price per share changes
  const handleBuyPriceChange = (val) => {
    const bPrice = parseFloat(val);
    setBuyPrice(val);
    const numUnits = parseFloat(units) || 0;
    if (!isNaN(bPrice) && bPrice >= 0 && numUnits > 0) {
      setInvestedAmount(Math.round(numUnits * bPrice));
    }
  };

  // Dynamic calculation when user directly inputs total invested amount
  const handleInvestedAmountChange = (val) => {
    const amt = parseFloat(val);
    setInvestedAmount(val);
    if (!isNaN(amt) && amt > 0 && buyPrice > 0) {
      const computedUnits = Math.round((amt / buyPrice) * 100) / 100;
      setUnits(computedUnits);
      setCurrentValue(Math.round(computedUnits * (currentPrice || buyPrice)));
    }
  };

  const handleApplyPreset = (preset) => {
    setName(preset.name);
    setType(preset.type);
    setCategory(preset.category);
    setUnits(preset.units);
    setBuyPrice(preset.buyPrice);
    setCurrentPrice(preset.currentPrice);
    setInvestedAmount(Math.round(preset.units * preset.buyPrice));
    setCurrentValue(Math.round(preset.units * preset.currentPrice));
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
    setBuyPrice(728.0);
    setCurrentPrice(1085.2);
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
                <h2 className="text-xl font-bold text-white">
                  {initialHolding ? `Buy More ${name}` : 'Add Portfolio Holding'}
                </h2>
                <p className="text-xs text-slate-400">
                  {initialHolding
                    ? 'Adjust units to automatically calculate your new investment amount'
                    : 'Record a stock, mutual fund, debt, or gold asset with dynamic price math'}
                </p>
              </div>
            </div>

            {/* Quick Presets Bar */}
            {!initialHolding && (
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
            )}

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

              {/* Units Stepper & Dynamic Calculation Box */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/90 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Shares / Units to Own</span>
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 5, 10, 25].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() => adjustUnits(delta)}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      >
                        +{delta}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustUnits(-1)}
                    className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center transition-all active:scale-95 shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    value={units}
                    onChange={(e) => handleUnitsChange(e.target.value)}
                    className="flex-1 px-3 py-2 text-center text-sm font-mono font-bold bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                  />

                  <button
                    type="button"
                    onClick={() => adjustUnits(1)}
                    className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center transition-all active:scale-95 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Avg Buy Price: <strong className="text-slate-200">₹{buyPrice.toLocaleString('en-IN')}</strong> / unit</span>
                  <span>Live Market NAV: <strong className="text-emerald-400">₹{currentPrice.toLocaleString('en-IN')}</strong></span>
                </div>
              </div>

              {/* Invested Amount & Current Value (Auto-varying) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Invested Principal Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={investedAmount}
                    onChange={(e) => handleInvestedAmountChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 font-bold"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Auto-calculated as: {units} units × ₹{buyPrice}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Current Market Value (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900/80 border border-slate-800 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500/50"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Est. Return: {((currentValue - investedAmount) >= 0 ? '+' : '')}₹{(currentValue - investedAmount).toLocaleString('en-IN')}
                  </p>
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
                      <span>Proceed to Risk Review</span>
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
                    <span>Adding Shares...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed & Add to Portfolio</span>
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
